<script setup lang="ts">
/**
 * 样机额度申请表单主体：新建 / 编辑、只读查看、审批 三种模式共用。
 * - edit：全部可编辑（系统带出字段除外），明细可增删，含附件
 * - readonly：全部禁用
 * - approve：由 editAll 决定是否整页可改（财务资产主管），明细多「核定合计金额」列，无附件、无增删行
 */
import { computed, reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconPlus, IconDelete, IconCaretRight } from '@arco-iconbox/vue-pangea-mobile';
import MscAttachmentUpload, { type MscAttachmentFile } from '@/components/msc/MscAttachmentUpload.vue';
import {
  APPLICANT,
  MERCHANT_OPTIONS,
  OPTIONS,
  SAP,
  emptyDetail,
  fmtMoney,
  lineTotal,
  type QuotaApply,
} from '@/data/quota';

const props = withDefaults(defineProps<{ model: QuotaApply; mode: 'edit' | 'readonly' | 'approve'; editAll?: boolean; approvedEditable?: boolean }>(), {
  editAll: false,
  approvedEditable: false,
});

const isApprove = computed(() => props.mode === 'approve');
/** 普通字段是否禁用 */
const lock = computed(() => props.mode === 'readonly' || (isApprove.value && !props.editAll));
const showApproved = computed(() => isApprove.value);
/** 只读字段一律用纯文本展示（不用禁用 / 只读输入框）：
 *  - 系统带出的字段（申请日期、SAP 额度、占用、超期等）在所有模式下都是文本；
 *  - tx = 查看页，或审批页中本节点无权修改的字段。禁用态只留给「有禁用条件」的场景 */
const isView = computed(() => props.mode === 'readonly');
const tx = computed(() => isView.value || (isApprove.value && lock.value));
const applyTypeLabel = computed(() => OPTIONS.applyType.find((o) => o.value === props.model.applyType)?.label ?? '—');
const canEditRows = computed(() => props.mode === 'edit');

const colSpan = { xs: 24, sm: 12, md: 8, xl: 6 };

// ====== 联动 ======
const totalOccupy = computed(() => SAP.used + (props.model.applyAmt || 0) / 10000);
const detailSum = computed(() =>
  props.model.details.reduce((a, d) => a + (showApproved.value ? (d.approved ?? lineTotal(d)) : lineTotal(d)), 0),
);
const analysis = computed(() => {
  const ds = props.model.details.filter((d) => d.model || d.storeName);
  if (!ds.length) return '';
  const qty = ds.reduce((a, d) => a + (d.qty || 0), 0);
  const stores = new Set(ds.map((d) => d.storeName).filter(Boolean)).size;
  return `共 ${ds.length} 行明细，涉及 ${stores} 家门店，合计 ${qty} 台；明细合计 ¥${fmtMoney(ds.reduce((a, d) => a + lineTotal(d), 0))}。中高端占比、低效及无效样机占比由系统按门店与样机标签自动校验。`;
});

// ====== 明细 ======
const selected = ref<number[]>([]);
function addRow() {
  props.model.details.push(emptyDetail());
}
function delRow(uid: number) {
  if (props.model.details.length <= 1) {
    Message.warning('样机明细至少保留一行');
    return;
  }
  const i = props.model.details.findIndex((d) => d.uid === uid);
  if (i >= 0) props.model.details.splice(i, 1);
}
function delSelected() {
  if (!selected.value.length) return Message.warning('请先勾选需要删除的明细行');
  if (selected.value.length >= props.model.details.length) return Message.warning('样机明细至少保留一行');
  props.model.details = props.model.details.filter((d) => !selected.value.includes(d.uid));
  selected.value = [];
}
function onQty(d: (typeof props.model.details)[number]) {
  // 编辑阶段核定金额跟随合计；审批阶段由审批人单独维护
  if (!isApprove.value) d.approved = lineTotal(d);
}
const detailColumns = computed(() => {
  const cols: Record<string, unknown>[] = [
    { title: '序号', slotName: 'no', width: 64 },
    { title: '上样型号', slotName: 'model', width: 190 },
    { title: '门店编码', slotName: 'storeCode', width: 130 },
    { title: '门店名称', slotName: 'storeName', width: 220 },
    { title: '展台面积（平米）', slotName: 'area', width: 130 },
    { title: '现有样机数量（台）', slotName: 'exist', width: 140 },
    { title: '数量', slotName: 'qty', width: 100 },
    { title: '单台金额（元）', slotName: 'unit', width: 130 },
    { title: '合计金额（元）', slotName: 'total', width: 130 },
  ];
  if (showApproved.value) cols.push({ title: '核定合计金额（元）', slotName: 'approved', width: 160 });
  cols.push({ title: '上样说明', slotName: 'note', width: 200 });
  if (canEditRows.value) cols.push({ title: '操作', slotName: 'ops', width: 80, fixed: 'right' });
  return cols;
});

// ====== 附件（MSC 附件上传组件）======
const fileSizes = reactive<Record<string, string>>({});
const attachList = computed<MscAttachmentFile[]>({
  get: () => props.model.files.map((n, i) => ({ uid: `f${i}-${n}`, name: n, size: fileSizes[n] || '—', status: 'success' as const })),
  set: (v) => {
    props.model.files = v.map((f) => f.name);
  },
});
const fmtSize = (n: number) => (n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + 'm' : Math.max(1, Math.round(n / 1024)) + 'k');
function onUpload(files: File[]) {
  files.forEach((f) => {
    if (props.model.files.includes(f.name)) return;
    props.model.files.push(f.name);
    fileSizes[f.name] = fmtSize(f.size);
  });
  Message.success('已上传 ' + files.length + ' 个文件');
}

// ====== 模块展开 / 收起 ======
const open = reactive({ base: true, fund: true, detail: true, attach: true });

</script>

<template>
  <div class="pg-qf">
    <!-- 主题 -->
    <div class="pg-qf__theme">
      <span class="pg-qf__theme-label"><i class="pg-qf__req">*</i>主题</span>
      <div v-if="tx" class="pg-qf__text">{{ model.theme || '—' }}</div><a-input v-else v-model="model.theme" :max-length="30" show-word-limit placeholder="请输入主题" :disabled="lock" class="pg-qf__theme-input" />
    </div>

    <!-- 基本信息 -->
    <section class="pg-qf__sec">
    <div class="pg-qf__title" @click="open.base = !open.base">
      <button class="pg-qf__fold" type="button" :aria-label="open.base ? '收起' : '展开'" :aria-expanded="open.base" @click.stop="open.base = !open.base">
        <IconCaretRight class="pg-qf__fold-ico" :class="{ 'is-open': open.base }" />
      </button>基本信息
    </div>
    <div v-show="open.base">
    <a-row :gutter="16" class="pg-qf__head">
      <a-col :xs="24" :sm="12" :xl="6">
        <div class="pg-qf__applicant">
          <a-avatar :size="40" class="pg-qf__avatar">{{ model.applicant.slice(0, 1) }}</a-avatar>
          <div>
            <div class="pg-qf__name">{{ model.applicant }}</div>
            <div class="pg-qf__phone">{{ APPLICANT.phone }}</div>
          </div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="12" :xl="6">
        <div class="pg-qf__lab">所属公司及部门</div>
        <div class="pg-qf__ro">{{ APPLICANT.org }} / {{ APPLICANT.dept.split(' | ')[0] }}</div>
      </a-col>
      <a-col :xs="24" :sm="12" :xl="6">
        <div class="pg-qf__lab"><i class="pg-qf__req">*</i>单据编号</div>
        <div class="pg-qf__ro">{{ model.no || '提交后系统自动生成' }}</div>
      </a-col>
      <a-col :xs="24" :sm="12" :xl="6">
        <div class="pg-qf__lab"><i class="pg-qf__req">*</i>是否生成上样任务</div>
        <div v-if="tx" class="pg-qf__text">{{ applyTypeLabel }}</div><a-select v-else v-model="model.applyType" :disabled="lock" :options="OPTIONS.applyType" />
      </a-col>
    </a-row>

    <a-form :model="model" layout="vertical" class="pg-qf__form">
      <a-row :gutter="20">
        <a-col v-bind="colSpan">
          <a-form-item label="申请日期" required><div class="pg-qf__text">{{ model.applyDate }}</div></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="记账公司" required>
            <div v-if="tx" class="pg-qf__text">{{ model.accountCompany || '—' }}</div><a-select v-else v-model="model.accountCompany" :disabled="lock" placeholder="请选择" :options="OPTIONS.accountCompany" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="期间" required>
            <div v-if="tx" class="pg-qf__text">{{ model.period || '—' }}</div><a-select v-else v-model="model.period" :disabled="lock" placeholder="请选择" :options="OPTIONS.period" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="销售组织" required>
            <div v-if="isView || isApprove" class="pg-qf__text">{{ model.org || '—' }}</div><a-select v-else v-model="model.org" :disabled="lock" placeholder="请选择" :options="OPTIONS.org" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="物料组" required>
            <div v-if="tx" class="pg-qf__text">{{ model.material || '—' }}</div><a-select v-else v-model="model.material" :disabled="lock" placeholder="请选择" :options="OPTIONS.material" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="额度类型" required>
            <div v-if="tx" class="pg-qf__text">{{ model.quotaType || '—' }}</div><a-select v-else v-model="model.quotaType" :disabled="lock" placeholder="请选择" :options="OPTIONS.quotaType" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="开始铺借账期"><div v-if="tx" class="pg-qf__text">{{ model.start || '—' }}</div><a-date-picker v-else v-model="model.start" :disabled="lock" style="width: 100%" /></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="结束铺借账期"><div v-if="tx" class="pg-qf__text">{{ model.end || '—' }}</div><a-date-picker v-else v-model="model.end" :disabled="lock" style="width: 100%" /></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="商家名称" required>
            <div v-if="tx" class="pg-qf__text">{{ model.merchant || '—' }}</div><a-select v-else v-model="model.merchant" :disabled="lock" placeholder="请选择" allow-search :options="MERCHANT_OPTIONS" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="信用控制范围" required>
            <div v-if="tx" class="pg-qf__text">{{ model.credit || '—' }}</div><a-select v-else v-model="model.credit" :disabled="lock" placeholder="请选择" :options="OPTIONS.credit" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="申请铺借额度（元）" required>
            <div v-if="tx" class="pg-qf__text">{{ fmtMoney(model.applyAmt) }}</div><a-input-number v-else v-model="model.applyAmt" :disabled="lock" :min="0" :precision="2" hide-button placeholder="0.00" style="width: 100%" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="审核铺借额度（元）">
            <div class="pg-qf__text">{{ isApprove ? fmtMoney(detailSum) : '—' }}</div>
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="SAP样机可用发货额度（元）"><div class="pg-qf__text">{{ fmtMoney(SAP.machine) }}</div></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="SAP正常机可用发货额度（元）"><div class="pg-qf__text">{{ fmtMoney(SAP.normal) }}</div></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="出样场景" required>
            <div v-if="tx" class="pg-qf__text">{{ model.scene || '—' }}</div><a-select v-else v-model="model.scene" :disabled="lock" placeholder="请选择" :options="OPTIONS.scene" />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="出样说明" required>
            <div v-if="tx" class="pg-qf__text">{{ model.sceneDesc || '—' }}</div><a-textarea v-else v-model="model.sceneDesc" :disabled="lock" :auto-size="{ minRows: 1, maxRows: 3 }" placeholder="说明本次出样目的、门店与机型规划" />
          </a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="推送额度时SAP样机可用发货额度"><div class="pg-qf__text">{{ fmtMoney(SAP.push) }}</div></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="【全品】当前SAP维护额度（万元）"><div class="pg-qf__text">{{ fmtMoney(SAP.maintain) }}</div></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="【全品】SAP已用额度（万元）"><div class="pg-qf__text">{{ fmtMoney(SAP.used) }}</div></a-form-item>
        </a-col>
        <a-col v-bind="colSpan">
          <a-form-item label="【全品】本次申请后总样机占用"><div class="pg-qf__text">{{ totalOccupy.toFixed(2) + ' 万元' }}</div></a-form-item>
        </a-col>
      </a-row>
    </a-form>
    </div>
    </section>

    <!-- 资金占用情况 -->
    <section class="pg-qf__sec">
    <div class="pg-qf__title" @click="open.fund = !open.fund">
      <button class="pg-qf__fold" type="button" :aria-label="open.fund ? '收起' : '展开'" :aria-expanded="open.fund" @click.stop="open.fund = !open.fund">
        <IconCaretRight class="pg-qf__fold-ico" :class="{ 'is-open': open.fund }" />
      </button>资金占用情况
    </div>
    <a-row v-show="open.fund" :gutter="20">
      <a-col v-bind="colSpan">
        <div class="pg-qf__lab">【全品】上月超期款（万元）</div>
        <div class="pg-qf__text">{{ fmtMoney(SAP.overdueAmt) }}</div>
      </a-col>
      <a-col v-bind="colSpan">
        <div class="pg-qf__lab">【全品】近3个月超期笔数</div>
        <div class="pg-qf__text">{{ String(SAP.overdueCnt) }}</div>
      </a-col>
    </a-row>
    </section>

    <!-- 样机明细 -->
    <section class="pg-qf__sec">
    <div class="pg-qf__title" @click="open.detail = !open.detail">
      <button class="pg-qf__fold" type="button" :aria-label="open.detail ? '收起' : '展开'" :aria-expanded="open.detail" @click.stop="open.detail = !open.detail">
        <IconCaretRight class="pg-qf__fold-ico" :class="{ 'is-open': open.detail }" />
      </button><i class="pg-qf__req">*</i>样机明细
      <span class="pg-qf__sum" @click.stop>明细合计：<b>¥{{ fmtMoney(detailSum) }}</b></span>
    </div>
    <div v-show="open.detail">
    <a-table
      row-key="uid"
      :columns="detailColumns as any"
      :data="model.details"
      :pagination="false"
      :row-selection="canEditRows ? { type: 'checkbox', showCheckedAll: true } : undefined"
      v-model:selected-keys="selected"
      :scroll="{ x: 1500 }"
      size="small"
    >
      <template #no="{ rowIndex }">{{ rowIndex + 1 }}</template>
      <template #model="{ record }"><span v-if="tx">{{ record.model || '—' }}</span><a-input v-else v-model="record.model" :disabled="lock" placeholder="如 BD/BC-202Z30HNGA" /></template>
      <template #storeCode="{ record }"><span v-if="tx">{{ record.storeCode || '—' }}</span><a-input v-else v-model="record.storeCode" :disabled="lock" placeholder="门店编码" /></template>
      <template #storeName="{ record }"><span v-if="tx">{{ record.storeName || '—' }}</span><a-input v-else v-model="record.storeName" :disabled="lock" placeholder="门店名称" /></template>
      <template #area="{ record }"><span v-if="tx">{{ record.area ?? '—' }}</span><a-input-number v-else v-model="record.area" :disabled="lock" :min="0" :precision="2" hide-button placeholder="请输入" /></template>
      <template #exist="{ record }"><span v-if="tx">{{ record.exist ?? '—' }}</span><a-input-number v-else v-model="record.exist" :disabled="lock" :min="0" hide-button placeholder="请输入" /></template>
      <template #qty="{ record }"><span v-if="tx">{{ record.qty }}</span><a-input-number v-else v-model="record.qty" :disabled="lock" :min="1" hide-button @change="onQty(record)" /></template>
      <template #unit="{ record }"><span v-if="tx">{{ fmtMoney(record.unit) }}</span><a-input-number v-else v-model="record.unit" :disabled="lock" :min="0" :precision="2" hide-button placeholder="0.00" @change="onQty(record)" /></template>
      <template #total="{ record }">{{ fmtMoney(lineTotal(record)) }}</template>
      <template #approved="{ record }">
        <span v-if="!approvedEditable">{{ fmtMoney(record.approved) }}</span>
        <a-input-number v-else v-model="record.approved" :disabled="!approvedEditable" :min="0" :precision="2" hide-button placeholder="0.00" />
      </template>
      <template #note="{ record }"><span v-if="tx">{{ record.note || '—' }}</span><a-input v-else v-model="record.note" :disabled="lock" :max-length="100" placeholder="上样说明（100字内）" /></template>
      <template #ops="{ record }"><a-link status="danger" @click="delRow(record.uid)">删除</a-link></template>
    </a-table>
    <a-space v-if="canEditRows" class="pg-qf__rowact" :size="8">
      <a-button @click="addRow"><template #icon><IconPlus /></template>添加明细行</a-button>
      <a-button status="danger" @click="delSelected"><template #icon><IconDelete /></template>删除所选</a-button>
    </a-space>

    <div class="pg-qf__note">
      <div class="pg-qf__lab">样机情况分析</div>
      <div class="pg-qf__text" :class="{ 'is-muted': !analysis }">{{ analysis || '会根据已填写的样机明细进行自动校验，如中高端占比、是否低效、无效样机占比等。' }}</div>
      <div class="pg-qf__lab pg-qf__lab--gap"><i class="pg-qf__req">*</i>样机情况说明</div>
      <div v-if="tx" class="pg-qf__text">{{ model.detailNote || '—' }}</div><a-textarea v-else v-model="model.detailNote" :disabled="lock" :auto-size="{ minRows: 2, maxRows: 4 }" placeholder="请根据样机情况分析填写增加样机的理由" />
    </div>
    </div>
    </section>

    <!-- 附件（审批页不展示） -->
    <template v-if="!isApprove">
      <section class="pg-qf__sec">
      <div class="pg-qf__title" @click="open.attach = !open.attach">
      <button class="pg-qf__fold" type="button" :aria-label="open.attach ? '收起' : '展开'" :aria-expanded="open.attach" @click.stop="open.attach = !open.attach">
        <IconCaretRight class="pg-qf__fold-ico" :class="{ 'is-open': open.attach }" />
      </button>附件
      </div>
      <div v-show="open.attach">
        <MscAttachmentUpload
          v-model:file-list="attachList"
          label=""
          :read-only="mode === 'readonly'"
          :accept="['pdf', 'png', 'jpg', 'xlsx', 'docx']"
          @upload="onUpload"
          @preview="Message.info('预览（演示）')"
          @download="Message.info('下载（演示）')"
          @batch-download="Message.info('批量下载（演示）')"
        />
      </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.pg-qf__req {
  margin-right: 2px;
  font-style: normal;
  color: rgb(var(--red-6));
}
.pg-qf__theme {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.pg-qf__theme-label {
  font-size: 14px;
  color: var(--color-text-2);
  white-space: nowrap;
}
.pg-qf__theme-input {
  max-width: 480px;
}
.pg-qf__title {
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
.pg-qf__fold {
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
.pg-qf__fold:hover {
  color: rgb(var(--primary-6));
}
.pg-qf__fold-ico {
  transition: transform 0.2s;
}
.pg-qf__fold-ico.is-open {
  transform: rotate(90deg);
}
.pg-qf__title--gap {
  margin-top: 24px;
}
/* 表单模块：每个模块下方 1px 分隔描边 */
.pg-qf__sec {
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--color-border-2);
}
/* 最底部的模块不加分隔线 */
.pg-qf__sec:last-child {
  padding-bottom: 0;
  margin-bottom: 0;
  border-bottom: none;
}
.pg-qf__head {
  align-items: center;
  padding: 12px 8px;
  margin: 0 0 16px !important;
  border-radius: var(--border-radius-large);
  background: var(--color-fill-1);
  row-gap: 12px;
}
.pg-qf__applicant {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pg-qf__avatar {
  background: rgb(var(--primary-6));
}
.pg-qf__name {
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-qf__phone {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-qf__lab {
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-qf__lab--gap {
  margin-top: 14px;
}
.pg-qf__text.is-muted {
  color: var(--color-text-3);
}
.pg-qf__text {
  min-height: 32px;
  line-height: 32px;
  color: var(--color-text-1);
  word-break: break-all;
}
.pg-qf__ro {
  line-height: 32px;
  color: var(--color-text-1);
  word-break: break-all;
}
.pg-qf__sum {
  margin-left: auto;
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-2);
  cursor: default;
}
.pg-qf__sum b {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-qf__rowact {
  margin-top: 12px;
}
.pg-qf__note {
  margin-top: 16px;
}
</style>
