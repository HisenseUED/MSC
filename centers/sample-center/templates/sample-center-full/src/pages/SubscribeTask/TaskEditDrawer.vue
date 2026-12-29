<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/**
 * 新建 / 编辑样机认购（右侧抽屉）
 * 发布范围：五级筛选 + 门店列表（勾选删除 / 导入）
 * 新品信息：汇总表 + 多组新品（表单 + 实时预览），底部 取消 / 暂存 / 提交
 */
import { computed, nextTick, reactive, ref } from 'vue';
import { Message, type FileItem } from '@arco-design/web-vue';
import { IconClose, IconDelete, IconDownload, IconRefresh, IconSearch, IconDoubleDown, IconDoubleUp } from '@arco-iconbox/vue-pangea-mobile';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import PromoPreviewCard from '@/components/PromoPreviewCard.vue';
import { money } from '@/utils/export';
import ImportModal from './ImportModal.vue';
import {
  DEFAULT_RANGE,
  MODEL_LIST,
  RF_LEVELS,
  allLeaves,
  cisCode,
  emptyProduct,
  saveTask,
  seriesForModel,
  type RfKey,
} from '@/data/mock';
import type { FlowStatus, ProductInfo, Task } from '@/data/types';

const emit = defineEmits<{ (e: 'saved', t: Task): void }>();

// ====== 抽屉状态 ======
const visible = ref(false);
const editId = ref<string>('');
const body = ref<HTMLElement>();

// ====== 发布范围 ======
const rfLabels: Record<RfKey, string> = { mkt: '营销中心', branch: '办事处', bd: 'BD', bu: 'BU', level: '门店级别' };
const RF = reactive<Record<RfKey, string>>({ mkt: '', branch: '', bd: '', bu: '', level: '' });
/** 点「筛选」后生效的条件 */
const RFApplied = reactive<Record<RfKey, string>>({ mkt: '', branch: '', bd: '', bu: '', level: '' });
const excluded = reactive(new Set<string>());
const imported = reactive(new Set<string>());
const checkedKeys = ref<string[]>([]);
const importedFiles = ref<string[]>([]);
const kw = ref('');
const pagination = reactive({
  current: 1,
  pageSize: 10,
  showTotal: true,
  showJumper: true,
  showPageSize: true,
  pageSizeOptions: [10, 20, 50, 100],
});

/** 第 i 级候选项：仅受其上级已选项约束 */
function rfOptions(level: RfKey): string[] {
  const i = RF_LEVELS.indexOf(level);
  const out: string[] = [];
  allLeaves.forEach((l) => {
    for (let j = 0; j < i; j++) {
      const k = RF_LEVELS[j];
      if (RF[k] && l.seg[j] !== RF[k]) return;
    }
    if (!out.includes(l.seg[i])) out.push(l.seg[i]);
  });
  return out;
}
const rfOpts = computed(() => {
  const m = {} as Record<RfKey, string[]>;
  RF_LEVELS.forEach((k) => (m[k] = rfOptions(k)));
  return m;
});
const LEVEL_ENUM = ['S', 'A1', 'A2', 'B1'];
const rfDefs: FilterDef[] = RF_LEVELS.map((k) => ({ key: k, label: rfLabels[k] }));

function onRfChange(key: RfKey, v: unknown) {
  RF[key] = (v as string) || '';
  const i = RF_LEVELS.indexOf(key);
  // 级联：变更某一级后清空其下级（门店级别固定枚举，不清）
  RF_LEVELS.slice(i + 1).forEach((k) => {
    if (k !== 'level') RF[k] = '';
  });
  if (RF.level && !rfOptions('level').includes(RF.level)) RF.level = '';
}
function rfSearch() {
  if (!RF_LEVELS.some((k) => RF[k])) {
    Message.warning('请至少选择一个筛选条件');
    return;
  }
  Object.assign(RFApplied, RF);
  pagination.current = 1;
  const n = rows.value.length;
  Message.info(n ? `已筛选出 ${n} 家门店` : '当前筛选条件下暂无门店');
}
function rfReset() {
  RF_LEVELS.forEach((k) => {
    RF[k] = '';
    RFApplied[k] = '';
  });
  kw.value = '';
  pagination.current = 1;
  Message.success('已重置发布范围筛选条件');
}

interface RangeRow {
  path: string;
  seg: string[];
  no: number;
}
/** 当前已选门店（筛选命中 − 已删除 + 导入/带入） */
const allRows = computed<{ path: string; seg: string[] }[]>(() => {
  const list: { path: string; seg: string[] }[] = [];
  const has = new Set<string>();
  if (RF_LEVELS.some((k) => RFApplied[k])) {
    allLeaves.forEach((l) => {
      if (excluded.has(l.path)) return;
      if (!RF_LEVELS.every((k, i) => !RFApplied[k] || l.seg[i] === RFApplied[k])) return;
      list.push(l);
      has.add(l.path);
    });
  }
  imported.forEach((p) => {
    if (!has.has(p)) list.push({ path: p, seg: p.split('/') });
  });
  return list;
});
const rows = computed<RangeRow[]>(() => {
  const k = kw.value.trim().toLowerCase();
  const view = k ? allRows.value.filter((r) => (r.seg[5] || '').toLowerCase().includes(k)) : allRows.value;
  return view.map((r, i) => ({ ...r, no: i + 1 }));
});

const rangeColumns = withEllipsis([
  { title: '序号', dataIndex: 'no', width: 70 },
  { title: '营销中心', slotName: 'c0', width: 120, ellipsis: true, tooltip: true },
  { title: '办事处', slotName: 'c1', width: 110, ellipsis: true, tooltip: true },
  { title: 'BD', slotName: 'c2', width: 80 },
  { title: 'BU', slotName: 'c3', width: 110 },
  { title: '门店级别', slotName: 'c4', width: 90 },
  { title: '门店名称', slotName: 'c5', width: 200, ellipsis: true, tooltip: true },
  { title: '门店CIS编码', slotName: 'cis', width: 130 },
]);

function deleteChecked() {
  const picked = allRows.value.filter((r) => checkedKeys.value.includes(r.path)).map((r) => r.path);
  if (!picked.length) {
    Message.warning('请先勾选需要删除的门店');
    return;
  }
  picked.forEach((p) => {
    if (imported.has(p)) imported.delete(p);
    else excluded.add(p);
  });
  checkedKeys.value = checkedKeys.value.filter((k) => !picked.includes(k));
  Message.success(`已删除 ${picked.length} 家门店`);
}
const importRef = ref<InstanceType<typeof ImportModal>>();
function onImported(name: string) {
  importedFiles.value.push(name);
  Message.success('导入成功：' + name);
}
function removeFile(i: number) {
  const [f] = importedFiles.value.splice(i, 1);
  Message.info('已删除：' + f);
}

// ====== 新品信息（多组）======
const pubRange = ref('信天翁app');
interface ProductForm extends ProductInfo {
  uid: number;
  period: string[];
  /** 产品图片：图片上传组件的文件列表（仅界面用，图片本身存在 img 里） */
  imgFiles: FileItem[];
  /** 默认图片（来源 CIS），「恢复默认」时还原为它 */
  defaultImg: string;
  /** 卡片是否展开填写（默认收起，仅显示摘要） */
  open: boolean;
}
let uid = 0;
const products = ref<ProductForm[]>([]);

function toForm(p: ProductInfo): ProductForm {
  return { ...p, uid: ++uid, period: p.start && p.end ? [p.start, p.end] : [], imgFiles: imgList(p.img), defaultImg: p.img || '', open: false };
}
function onModelChange(p: ProductForm, v: string) {
  p.model = v || '';
  p.series = seriesForModel(p.model);
}
function onPeriodChange(p: ProductForm, v: unknown) {
  const arr = (v as string[] | undefined) || [];
  p.period = arr;
  p.start = arr[0] || '';
  p.end = arr[1] || '';
}
function imgList(url?: string): FileItem[] {
  return url ? [{ uid: 'img-' + Date.now(), name: '产品图片', url, status: 'done' }] : [];
}
function onImgChange(p: ProductForm, list: FileItem[]) {
  const f = list[list.length - 1];
  if (!f) {
    p.img = '';
    p.imgFiles = [];
    return;
  }
  const raw = f.file;
  if (!raw) return;
  if (raw.size > 10 * 1024 * 1024) return Message.warning('单张图片不能超过10MB');
  const reader = new FileReader();
  reader.onload = () => {
    p.img = String(reader.result);
    p.imgFiles = [{ uid: f.uid, name: raw.name, url: p.img, status: 'done' }];
  };
  reader.readAsDataURL(raw);
}
function restoreImg(p: ProductForm) {
  p.img = p.defaultImg;
  p.imgFiles = imgList(p.defaultImg);
  Message.success('已恢复默认产品图片');
}
function summaryOf(p: ProductForm) {
  const e = (v: unknown) => (v === undefined || v === null || v === '' || v === 0 ? '--' : String(v));
  return [
    { label: '主题', value: e(p.theme) },
    { label: '产品型号', value: e(p.model) },
    { label: '产品系列', value: e(p.series) },
    { label: '零售建议价格', value: p.retail ? money(p.retail) : '--' },
    { label: '产品认购价', value: p.price ? money(p.price) : '--' },
    { label: '有效期时间', value: p.start && p.end ? `${p.start} ~ ${p.end}` : '--' },
  ];
}
function resetAll() {
  products.value.forEach((_, i) => resetGroup(i, true));
  Message.success('已重置新品信息');
}
function removeGroup(i: number) {
  if (i === 0) return;
  products.value.splice(i, 1);
  Message.success('已删除该组新品信息');
}
function resetGroup(i: number, silent = false) {
  const old = products.value[i];
  products.value.splice(i, 1, toForm(emptyProduct()));
  products.value[i].uid = old.uid;
  if (!silent) Message.success('已重置新品信息');
}

// ====== 打开 / 保存 ======
function resetRange(paths: string[]) {
  RF_LEVELS.forEach((k) => {
    RF[k] = '';
    RFApplied[k] = '';
  });
  excluded.clear();
  imported.clear();
  paths.forEach((p) => imported.add(p));
  checkedKeys.value = [];
  importedFiles.value = [];
  kw.value = '';
  pagination.current = 1;
}

function open(task?: Task) {
  editId.value = task?.id ?? '';
  if (task) {
    const range = task.range ?? allLeaves.filter((l) => task.stores.some((s) => s.store === l.seg[5])).map((l) => l.path);
    resetRange(range);
    products.value = task.products.map((p) => toForm({ ...p }));
  } else {
    resetRange(DEFAULT_RANGE);
    products.value = [toForm(emptyProduct())];
  }
  pubRange.value = '信天翁app';
  visible.value = true;
  nextTick(() => body.value && (body.value.scrollTop = 0));
}
defineExpose({ open });

function save(flow: FlowStatus) {
  const first = products.value[0];
  if (!first || !first.theme.trim() || !first.price) {
    Message.warning('请填写第一组产品的弹窗主题与产品认购价');
    return;
  }
  if (flow !== '暂存' && !allRows.value.length) {
    Message.warning('请先选择发布范围（至少 1 家门店）');
    return;
  }
  const list: ProductInfo[] = products.value.map((p) => {
    const { uid: _u, period: _p, ...rest } = p;
    return { ...rest, series: p.series || seriesForModel(p.model) };
  });
  const task = saveTask({
    editId: editId.value || undefined,
    flow,
    range: allRows.value.map((r) => r.path),
    products: list,
  });
  visible.value = false;
  emit('saved', task);
}
</script>

<template>
  <a-drawer
    v-model:visible="visible"
    class="pg-edit-drawer"
    :width="960"
    :mask-closable="false"
    unmount-on-close
    @cancel="visible = false"
  >
    <template #header>
      <div class="pg-ed__hd">
        <span class="pg-ed__title">{{ editId ? `编辑样机认购（${editId}）` : '新建样机认购' }}</span>
        <button class="pg-ed__close" type="button" aria-label="关闭" @click="visible = false"><IconClose /></button>
      </div>
    </template>
    <div ref="body" class="pg-ed">
      <!-- 发布范围 -->
      <section class="pg-ed__sec">
        <h3 class="pg-ed__h">发布范围</h3>
        <FilterGrid :defs="rfDefs" :cols="3" @query="rfSearch" @reset="rfReset">
          <template #field="{ def }">
            <a-select
              :model-value="RF[def.key as RfKey] || undefined"
              placeholder="全部"
              allow-clear
              allow-search
              @change="(v: unknown) => onRfChange(def.key as RfKey, v)"
            >
              <a-option
                v-for="o in def.key === 'level' ? LEVEL_ENUM : rfOpts[def.key as RfKey]"
                :key="o"
                :value="o"
                :disabled="def.key === 'level' && !rfOpts.level.includes(o)"
              >{{ o }}</a-option>
            </a-select>
          </template>
        </FilterGrid>
      </section>

      <!-- 新品信息 -->
      <section class="pg-ed__sec">
        <h3 class="pg-ed__h pg-ed__h--bar">
          新品信息
          <a-link class="pg-ed__h-act" @click="resetAll"><template #icon><icon-refresh /></template>重置</a-link>
        </h3>
        <div
          v-for="(p, i) in products"
          :key="p.uid"
          class="pg-ed__group"
        >
          <div class="pg-ed__group-head">
            <a-space :size="16">
              <a-link v-if="i > 0" status="danger" @click="removeGroup(i)"><template #icon><icon-delete /></template>删除</a-link>
              <a-button v-if="p.open" type="secondary" size="small" @click="p.open = false">
                收起<IconDoubleUp class="pg-ed__toggle-ico" />
              </a-button>
              <a-button v-else type="primary" size="small" @click="p.open = true">
                填写新品信息<IconDoubleDown class="pg-ed__toggle-ico" />
              </a-button>
            </a-space>
          </div>
          <!-- 收起态：只读摘要，点击任意处展开 -->
          <div v-if="!p.open" class="pg-ed__summary" @click="p.open = true">
            <div v-for="it in summaryOf(p)" :key="it.label" class="pg-ed__sum-item">
              <div class="pg-ed__sum-lab">{{ it.label }}</div>
              <a-typography-text class="pg-ed__sum-val" :ellipsis="{ showTooltip: true }">{{ it.value }}</a-typography-text>
            </div>
          </div>
          <div v-else class="pg-ed__group-body">
            <a-form :model="p" layout="vertical" class="pg-ed__form">
              <a-row :gutter="16">
                <a-col v-if="i === 0" :span="12">
                  <a-form-item>
                    <template #label>发布范围<span class="pg-ed__note">新品弹窗发布渠道</span></template>
                    <a-select v-model="pubRange">
                      <a-option value="信天翁app">信天翁app</a-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="24">
                  <a-form-item label="弹窗主题"><a-input v-model="p.theme" placeholder="请输入" allow-clear /></a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="产品型号">
                    <a-auto-complete
                      :model-value="p.model"
                      :data="MODEL_LIST"
                      placeholder="输入关键词搜索"
                      allow-clear
                      @change="(v: string) => onModelChange(p, v)"
                      @select="(v: unknown) => onModelChange(p, String(v))"
                    />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="产品系列">
                    <a-input :model-value="p.series" readonly placeholder="根据产品型号自动带出" />
                  </a-form-item>
                </a-col>
                <a-col :span="24">
                  <a-form-item label="产品简介"><a-textarea v-model="p.intro" placeholder="请输入" :auto-size="{ minRows: 2, maxRows: 4 }" /></a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="零售建议价（¥）">
                    <a-input-number :model-value="p.retail || undefined" :min="0" :precision="2" hide-button placeholder="请输入" style="width: 100%" @update:model-value="(v?: number) => (p.retail = v ?? 0)" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="产品认购价（¥）">
                    <a-input-number :model-value="p.price || undefined" :min="0" :precision="2" hide-button placeholder="请输入" style="width: 100%" @update:model-value="(v?: number) => (p.price = v ?? 0)" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="有效期时间">
                    <a-range-picker :model-value="p.period" style="width: 100%" @change="(v: unknown) => onPeriodChange(p, v)" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item label="发布频率">
                    <a-select :model-value="p.freq || undefined" placeholder="请选择" @change="(v: unknown) => (p.freq = String(v ?? ''))">
                      <a-option>每天一次</a-option>
                      <a-option>每周一次</a-option>
                      <a-option>登录即显示</a-option>
                    </a-select>
                  </a-form-item>
                </a-col>
                <a-col :span="24">
                  <a-form-item label="产品图片" extra="说明：图片默认来源CIS中的产品图片，支持 png / jpg，单张不超过10MB">
                    <div class="pg-ed__imgup">
                      <a-upload
                        list-type="picture-card"
                        accept=".png,.jpg,.jpeg"
                        :limit="1"
                        :auto-upload="false"
                        :file-list="p.imgFiles"
                        image-preview
                        @change="(list: FileItem[]) => onImgChange(p, list)"
                      />
                      <a-button :disabled="p.img === p.defaultImg" @click="restoreImg(p)">恢复默认</a-button>
                    </div>
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
            <div class="pg-ed__preview">
              <div class="pg-ed__preview-t">弹窗效果预览（实时生成）</div>
              <PromoPreviewCard
                :model="p.model"
                :price="p.price"
                :retail="p.retail"
                :img="p.img"
                :start="p.start"
                :end="p.end"
              />
              <a-button type="primary" long class="pg-ed__gen" @click="Message.success('宣传图片已生成并下载（Demo）')">
                <template #icon><IconDownload /></template>
                生成并下载宣传图
              </a-button>
            </div>
          </div>
        </div>
      </section>
      <!-- 认购门店信息 -->
      <section class="pg-ed__sec">
        <h3 class="pg-ed__h">认购门店信息</h3>
        <div class="pg-ed__tools">
          <a-space :size="8">
            <a-button type="secondary" @click="importRef?.open()">导入</a-button>
            <a-button status="danger" @click="deleteChecked">
              <template #icon><icon-delete /></template>删除
            </a-button>
          </a-space>
          <a-input v-model="kw" class="pg-ed__search" allow-clear placeholder="搜索门店名称" @input="pagination.current = 1" @clear="pagination.current = 1">
            <template #prefix><IconSearch /></template>
          </a-input>
        </div>
        <div v-if="importedFiles.length" class="pg-ed__files">
          <a-tag v-for="(f, i) in importedFiles" :key="f + i" closable @close="removeFile(i)">{{ f }}</a-tag>
        </div>
        <a-table
          row-key="path"
          :columns="rangeColumns"
          :data="rows"
          :pagination="pagination"
          :row-selection="{ type: 'checkbox', showCheckedAll: true }"
          v-model:selected-keys="checkedKeys"
          :scroll="{ x: 840 }"
          size="small"
          @page-change="(p: number) => (pagination.current = p)"
          @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
        >
          <template #empty>
            {{
              kw
                ? `未找到门店名称包含「${kw}」的门店`
                : RF_LEVELS.some((k) => RFApplied[k])
                  ? '当前筛选条件下暂无门店'
                  : '请选择营销中心 / 办事处 / BD / BU / 门店级别后点击「筛选」查看门店列表'
            }}
          </template>
          <template #c0="{ record }">{{ record.seg[0] }}</template>
          <template #c1="{ record }">{{ record.seg[1] }}</template>
          <template #c2="{ record }">{{ record.seg[2] }}</template>
          <template #c3="{ record }">{{ record.seg[3] }}</template>
          <template #c4="{ record }">{{ record.seg[4] }}</template>
          <template #c5="{ record }">{{ record.seg[5] }}</template>
          <template #cis="{ record }">{{ cisCode(record.path) }}</template>
        </a-table>
      </section>
    </div>

    <template #footer>
      <a-space :size="8">
        <a-button @click="visible = false">取消</a-button>
        <a-button @click="save('暂存')">暂存</a-button>
        <a-button type="primary" @click="save('已提交')">提交</a-button>
      </a-space>
    </template>
    <ImportModal ref="importRef" @confirm="onImported" />
  </a-drawer>
</template>

<style scoped>
.pg-ed__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.pg-ed__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: none;
  font-size: 16px;
  color: var(--color-fill-5);
  cursor: pointer;
}
.pg-ed__close:hover {
  color: var(--color-text-1);
}
.pg-ed__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-ed__sec {
  margin-bottom: 28px;
}
.pg-ed__h {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--color-text-1);
}
.pg-ed__note {
  margin-left: 8px;
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-3);
}
.pg-ed__rf-item {
  min-width: 0;
}
.pg-ed__label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-ed__rf-item :deep(.arco-select-view-single) {
  width: 100%;
}
.pg-ed__tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 12px;
}
.pg-ed__search {
  width: 200px;
}
.pg-ed__files {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}
.pg-ed__pub {
  width: 280px;
  margin-bottom: 12px;
}
.pg-ed__group {
  margin: 16px 0;
  border-radius: var(--border-radius-large);
  background: var(--color-fill-1);
}
.pg-ed__group-head {
  display: flex;
  justify-content: flex-end;
  padding: 12px 16px 0;
}
.pg-ed__toggle-ico {
  margin-left: 2px;
}
.pg-ed__summary {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
  padding: 4px 16px 16px;
  cursor: pointer;
}
.pg-ed__sum-lab {
  margin-bottom: 4px;
  font-size: 12px;
  line-height: 20px;
  color: var(--color-text-3);
}
.pg-ed__sum-val {
  display: block;
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
}
.pg-ed__h--bar {
  align-items: center;
  justify-content: space-between;
}
.pg-ed__h-act {
  font-size: 14px;
  font-weight: 400;
}
.pg-ed__group-body {
  display: flex;
  gap: 20px;
  padding: 16px;
}
.pg-ed__form {
  flex: 1;
  min-width: 0;
}
.pg-ed__preview {
  width: 324px;
  flex-shrink: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border-radius: var(--border-radius-large);
}
.pg-ed__preview-t {
  margin-bottom: 8px;
  text-align: center;
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-ed__imgup {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.pg-ed__imgup :deep(.arco-upload-picture-card) {
  background-color: var(--color-bg-1);
  border: 1px dashed var(--color-border-3);
}
.pg-ed__imgup :deep(.arco-upload-list-picture) {
  background-color: var(--color-bg-1);
  border: 1px solid var(--color-border-2);
}
.pg-ed__imgup :deep(.arco-upload-picture-card:hover) {
  border-color: rgb(var(--primary-6));
}
.pg-ed__gen {
  align-self: stretch;
  margin-top: 12px;
}
</style>

<!-- 抽屉容器覆盖：非 scoped（抽屉 teleport 出去，不带 data-v） -->
<style lang="less">
.arco-drawer-container.pg-edit-drawer .arco-drawer,
.arco-drawer-container.pg-edit-drawer .arco-drawer-content {
  overflow: hidden;
}
.arco-drawer-container.pg-edit-drawer .arco-drawer-header {
  height: 48px;
  margin: 0;
  padding: 0 20px;
  border-bottom: 1px solid var(--color-border-2);
}
.arco-drawer-container.pg-edit-drawer .arco-drawer-body {
  padding: 20px;
  overflow-y: auto;
}
.arco-drawer-container.pg-edit-drawer .arco-drawer-footer {
  height: 64px;
  margin: 0;
  padding: 0 20px;
  border-top: 1px solid var(--color-border-2);
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
</style>
