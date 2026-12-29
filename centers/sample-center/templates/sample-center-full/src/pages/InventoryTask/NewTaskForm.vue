<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/**
 * 新建自有渠道样机盘点任务（整页）
 * 基本信息 + 盘点范围（级联筛选 + 门店表）+ 待盘点物料组对应型号范围（穿梭框）+ 任务备注
 */
import { computed, h, reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconCaretRight, IconDelete, IconSearch, IconUpload } from '@arco-iconbox/vue-pangea-mobile';
import PageCard from '@/components/PageCard.vue';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import ImportModal from '@/pages/SubscribeTask/ImportModal.vue';
import ModelTransfer from './ModelTransfer.vue';
import { SF_KEYS, STORE_DATA, addInvTask, type SfKey, type StoreRow } from '@/data/inventory';

const emit = defineEmits<{ (e: 'back'): void; (e: 'submitted', id: string): void }>();

// 盘点方式 / 样机类型枚举
const PMETHODS = ['拍照', '扫码'];
const STYPES = ['全部', '折扣样机', '普通样机'];

// ====== 模块展开 / 收起 ======
const open = reactive({ base: true, group: true, scope: true, remark: true });

// ====== 基本信息 ======
const form = reactive({
  name: '',
  period: [] as string[],
  pmethod: '拍照',
  stype: '全部',
  remark: '',
});

// ====== 盘点范围 ======
const removed = reactive(new Set<string>());
const draft = reactive<Record<SfKey, string[]>>({ mc: [], lvl: [], type: [], store: [] });
const applied = ref<Partial<Record<SfKey, string[]>>>({});
const nameKw = ref('');
const checked = ref<string[]>([]);
const importedFiles = ref<string[]>([]);
const importRef = ref<InstanceType<typeof ImportModal>>();
const importModelRef = ref<InstanceType<typeof ImportModal>>();

/** 取第 i 级候选项：仅受其上级已选项约束 */
function pick(i: number, getter: (k: SfKey) => string[] | undefined): StoreRow[] {
  let rows = STORE_DATA.filter((r) => !removed.has(r.cis));
  for (let j = 0; j < i; j++) {
    const k = SF_KEYS[j].key;
    const v = getter(k);
    if (v && v.length) rows = rows.filter((r) => v.includes(String(r[k])));
  }
  return rows;
}
const sfOptions = computed(() =>
  SF_KEYS.map((f, i) => ({
    ...f,
    options: Array.from(new Set(pick(i, (k) => draft[k]).map((r) => r[f.key]))),
  })),
);
function onSfChange(i: number) {
  // 上级变化后，剔除下级已选中不再可选的值
  SF_KEYS.slice(i + 1).forEach((f, off) => {
    const opts = sfOptions.value[i + 1 + off].options;
    draft[f.key] = draft[f.key].filter((v) => opts.includes(v));
  });
}
const scopeRows = computed(() => pick(SF_KEYS.length, (k) => applied.value[k]));
const shownRows = computed(() => {
  const kw = nameKw.value.trim();
  return kw ? scopeRows.value.filter((r) => r.store.includes(kw)) : scopeRows.value;
});

const pagination = reactive({ current: 1, pageSize: 10, showTotal: true, showJumper: true, showPageSize: true, pageSizeOptions: [10, 20, 50] });

/** 型号范围（不再按物料组收敛，展示全部品牌） */
const modelScope = ref<string[] | null>(null);
const models = ref<string[]>([]);

function doQuery() {
  applied.value = Object.fromEntries(SF_KEYS.filter((f) => draft[f.key].length).map((f) => [f.key, draft[f.key].slice()]));
  nameKw.value = '';
  pagination.current = 1;
  Message.info('已按筛选条件查询门店');
}
function doReset() {
  SF_KEYS.forEach((f) => (draft[f.key] = []));
  applied.value = {};
  nameKw.value = '';
  pagination.current = 1;
  modelScope.value = null;
  Message.info('已重置筛选条件');
}
function deleteChecked() {
  const picked = scopeRows.value.filter((r) => checked.value.includes(r.cis));
  if (!picked.length) {
    Message.warning('请先勾选需要删除的门店');
    return;
  }
  picked.forEach((r) => removed.add(r.cis));
  checked.value = checked.value.filter((c) => !picked.some((r) => r.cis === c));
  Message.success(`已删除 ${picked.length} 家门店`);
}
const sfDefs: FilterDef[] = SF_KEYS.map((f) => ({ key: f.key, label: f.label }));
const columns = withEllipsis([
  { title: '序号', slotName: 'no', width: 70 },
  { title: '营销中心', dataIndex: 'mc', width: 130 },
  { title: '市场级别', dataIndex: 'lvl', width: 110 },
  { title: '渠道店型', dataIndex: 'type', width: 130 },
  { title: '门店名称', dataIndex: 'store', width: 170, filterable: { filter: () => true, slotName: 'store-filter', icon: () => h(IconSearch) } },
  { title: '门店CIS编码', dataIndex: 'cis', width: 140 },
]);

function onModelImported(name: string) {
  Message.success('文件校验通过，型号信息导入完成：' + name);
}
function onImported(name: string) {
  importedFiles.value.push(name);
  Message.success('文件校验通过，门店信息导入完成');
}

// ====== 提交 ======
function saveDraft() {
  Message.success('已保存草稿（演示）');
}
function submit() {
  if (!form.name.trim()) return Message.warning('请输入任务名称');
  if (form.period.length < 2) return Message.warning('请选择任务时间');
  if (!scopeRows.value.length) return Message.warning('请先选择盘点范围（至少 1 家门店）');
  if (!models.value.length) return Message.warning('请选择待盘点物料组对应型号范围');
  const t = addInvTask({
    name: form.name.trim(),
    start: form.period[0],
    end: form.period[1],
    groups: Array.from(new Set(scopeRows.value.map((r) => r.group))),
    stores: scopeRows.value.map((r) => ({ mc: r.mc, store: r.store })),
    models: models.value.map((k) => k.split('|')[2]),
    remark: form.remark,
  });
  Message.success('提交成功');
  emit('submitted', t.id);
}
</script>

<template>
  <PageCard title="新建自有渠道样机盘点任务" tab-title="自有渠道样机盘点" show-back @back="emit('back')">
    <template #actions>
      <a-space :size="8">
        <a-button @click="emit('back')">取消</a-button>
        <a-button @click="saveDraft">保存草稿</a-button>
        <a-button type="primary" @click="submit">提交</a-button>
      </a-space>
    </template>

    <section class="pg-nt__sec">
    <div class="pg-nt__title pg-nt__title--first" @click="open.base = !open.base">
      <button class="pg-nt__fold" type="button" :aria-label="open.base ? '收起' : '展开'" :aria-expanded="open.base" @click.stop="open.base = !open.base">
        <IconCaretRight class="pg-nt__fold-ico" :class="{ 'is-open': open.base }" />
      </button>基本信息
    </div>
    <a-form v-show="open.base" :model="form" layout="vertical">
      <a-row :gutter="24">
        <a-col :xs="24" :md="12" :xl="6">
          <a-form-item label="任务名称" required>
            <a-input v-model="form.name" placeholder="请输入任务名称" allow-clear />
          </a-form-item>
        </a-col>
        <a-col :xs="24" :md="12" :xl="6">
          <a-form-item label="任务时间" required>
            <a-range-picker v-model="form.period" style="width: 100%" />
          </a-form-item>
        </a-col>
        <a-col :xs="24" :md="12" :xl="6">
          <a-form-item label="盘点方式" required>
            <a-select v-model="form.pmethod">
              <a-option v-for="m in PMETHODS" :key="m" :value="m">{{ m }}</a-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :xs="24" :md="12" :xl="6">
          <a-form-item label="样机类型" required>
            <a-select v-model="form.stype">
              <a-option v-for="t in STYPES" :key="t" :value="t">{{ t }}</a-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
    </section>
    <section class="pg-nt__sec">
    <div class="pg-nt__title" @click="open.group = !open.group">
      <button class="pg-nt__fold" type="button" :aria-label="open.group ? '收起' : '展开'" :aria-expanded="open.group" @click.stop="open.group = !open.group">
        <IconCaretRight class="pg-nt__fold-ico" :class="{ 'is-open': open.group }" />
      </button>待盘点物料组
    </div>
    <div v-show="open.group">
      <div class="pg-nt__modelhead">
        <span class="pg-nt__modellabel"><i class="pg-nt__req">*</i>待盘点物料组对应型号范围</span>
        <a-button type="secondary" @click="importModelRef?.open()">
          <template #icon><IconUpload /></template>导入型号
        </a-button>
      </div>
      <ModelTransfer v-model="models" :scope="modelScope" />
      <div class="pg-nt__tip">请选择本次盘点的待盘点物料组对应型号范围</div>
    </div>
    </section>
    <section class="pg-nt__sec">
    <div class="pg-nt__title" @click="open.scope = !open.scope">
      <button class="pg-nt__fold" type="button" :aria-label="open.scope ? '收起' : '展开'" :aria-expanded="open.scope" @click.stop="open.scope = !open.scope">
        <IconCaretRight class="pg-nt__fold-ico" :class="{ 'is-open': open.scope }" />
      </button>盘点范围
    </div>
    <div v-show="open.scope">
    <FilterGrid :defs="sfDefs" @query="doQuery" @reset="doReset">
      <template #field="{ def }">
        <a-select
          v-model="draft[def.key as SfKey]"
          multiple
          allow-clear
          allow-search
          :max-tag-count="1"
          placeholder="请选择"
          :options="sfOptions.find((x) => x.key === def.key)?.options"
          @change="onSfChange(SF_KEYS.findIndex((x) => x.key === def.key))"
        />
      </template>
    </FilterGrid>
    <a-space class="pg-nt__tools" :size="8">
      <a-button type="secondary" @click="importRef?.open()">
        <template #icon><IconUpload /></template>导入门店
      </a-button>
      <a-button status="danger" @click="deleteChecked">
        <template #icon><IconDelete /></template>删除
      </a-button>
    </a-space>
    <div v-if="importedFiles.length" class="pg-nt__files">
      <a-tag v-for="(f, i) in importedFiles" :key="f + i" closable @close="importedFiles.splice(i, 1)">{{ f }}</a-tag>
    </div>
    <a-table
      row-key="cis"
      :columns="columns"
      :data="shownRows"
      :pagination="pagination"
      :row-selection="{ type: 'checkbox', showCheckedAll: true }"
      v-model:selected-keys="checked"
      :scroll="{ x: 860 }"
      @page-change="(p: number) => (pagination.current = p)"
      @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
    >
      <template #empty>暂无数据</template>
      <template #no="{ rowIndex }">{{ (pagination.current - 1) * pagination.pageSize + rowIndex + 1 }}</template>
      <!-- 表头筛选：搜索门店名称 -->
      <template #store-filter="{ handleFilterConfirm, handleFilterReset }">
        <div class="pg-nt__colfilter">
          <a-input v-model="nameKw" placeholder="请输入门店名称" allow-clear @press-enter="handleFilterConfirm" />
          <div class="pg-nt__colfilter-act">
            <a-button size="small" @click="() => { nameKw = ''; pagination.current = 1; handleFilterReset(); }">重置</a-button>
            <a-button size="small" type="primary" @click="() => { pagination.current = 1; handleFilterConfirm(); }">搜索</a-button>
          </div>
        </div>
      </template>
    </a-table>
    </div>
    </section>
    <section class="pg-nt__sec">
    <div class="pg-nt__title" @click="open.remark = !open.remark">
      <button class="pg-nt__fold" type="button" :aria-label="open.remark ? '收起' : '展开'" :aria-expanded="open.remark" @click.stop="open.remark = !open.remark">
        <IconCaretRight class="pg-nt__fold-ico" :class="{ 'is-open': open.remark }" />
      </button>任务备注
    </div>
    <a-textarea v-show="open.remark" v-model="form.remark" placeholder="请输入内容" :auto-size="{ minRows: 3, maxRows: 6 }" :max-length="200" show-word-limit />
    </section>

    <template #extra>
      <ImportModal ref="importModelRef" subject="型号信息" tpl-name="型号信息导入模板" :tpl-cols="['物料组', '产品系列', '型号']" :tpl-rows="[['冰箱', '海信冰箱', 'BCD-506S3SCZGA'], ['冰箱', '容声冰箱', 'BCD-600P50FZGBX雪霁影'], ['电视', '海信电视', '100D75S'], ['洗衣机', '海信洗衣机', 'WH120E5S']]" @confirm="onModelImported" />
      <ImportModal ref="importRef" tpl-name="门店信息导入模板" :tpl-cols="['序号', '营销中心', 'BU', '门店名称', '门店编码', '品类大类', '样机型号']" :tpl-rows="[['1', '青岛营销中心', '青岛BU', '李沧万达店', 'CIS76989564', '冰箱', 'BCD-470WU'], ['2', '济南营销中心', '济南BU', '泉城路店', 'CIS18135291', '冷柜', 'BC/BD-318HT']]" @confirm="onImported" />
    </template>
  </PageCard>
</template>

<style scoped>
.pg-nt__tools {
  display: flex;
  margin: 12px 0;
}
.pg-nt__colfilter {
  width: 220px;
  padding: 12px;
  border-radius: var(--border-radius-medium);
  background: var(--color-bg-popup);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
.pg-nt__colfilter-act {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}
.pg-nt__title {
  cursor: pointer;
  user-select: none;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-nt__fold {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  margin-left: -4px;
  border: none;
  background: none;
  color: var(--color-text-2);
  cursor: pointer;
}
.pg-nt__fold:hover {
  color: rgb(var(--primary-6));
}
.pg-nt__fold-ico {
  transition: transform 0.2s;
}
.pg-nt__fold-ico.is-open {
  transform: rotate(90deg);
}
.pg-nt__title--first {
  margin-top: 8px;
}
.pg-nt__sec {
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--color-border-2);
}
/* 最底部的模块不加分隔线 */
.pg-nt__sec:last-child {
  padding-bottom: 0;
  margin-bottom: 0;
  border-bottom: none;
}
.pg-nt__title--gap {
  margin-top: 24px;
}
.pg-nt__req {
  color: rgb(var(--red-6));
  font-style: normal;
}
.pg-nt__files {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}
.pg-nt__modelhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.pg-nt__modellabel {
  font-size: 14px;
  color: var(--color-text-1);
}
.pg-nt__tip {
  margin-top: 8px;
  font-size: 12px;
  color: var(--color-text-3);
}
</style>
