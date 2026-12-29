<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/**
 * 样机额度申请：列表 + 新建/编辑 + 查看 + 审批（整页视图切换）
 */
import { computed, reactive, ref } from 'vue';
import { Message, Modal } from '@arco-design/web-vue';
import { IconLeft } from '@arco-iconbox/vue-pangea-mobile';
import PageCard from '@/components/PageCard.vue';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import QuotaFormBody from './QuotaFormBody.vue';
import ApprovePage from './ApprovePage.vue';
import {
  STATUS_TEXT,
  deepClone,
  fmtMoney,
  lineTotal,
  newApply,
  quotaList,
  saveApply,
  withdrawApply,
  type QuotaApply,
  type QuotaStatus,
} from '@/data/quota';
import { downloadXls } from '@/utils/export';
import { statusColor } from '@/utils/statusTag';

type View = 'list' | 'form' | 'detail' | 'approve';
const view = ref<View>('list');
const TAB = '样机额度申请';

// ====== 筛选 ======
const defs: FilterDef[] = [
  { key: 'no', label: '单据编号' },
  { key: 'theme', label: '主题' },
  { key: 'applyType', label: '是否生成上样任务' },
  { key: 'quotaType', label: '额度类型' },
  { key: 'status', label: '状态' },
  { key: 'merchant', label: '商家名称' },
  { key: 'date', label: '申请日期' },
];
const empty = () => ({ no: '', theme: '', applyType: '', quotaType: '', status: '', merchant: '', date: '' });
const draft = reactive(empty());
const applied = reactive(empty());
function doQuery() {
  Object.assign(applied, draft);
  pagination.current = 1;
}
function doReset() {
  Object.assign(draft, empty());
  Object.assign(applied, empty());
  pagination.current = 1;
}
const filtered = computed(() =>
  quotaList.filter(
    (r) =>
      (!applied.no || r.no.includes(applied.no.trim())) &&
      (!applied.theme || r.theme.includes(applied.theme.trim())) &&
      (!applied.applyType || r.applyType === applied.applyType) &&
      (!applied.quotaType || r.quotaType === applied.quotaType) &&
      (!applied.status || r.status === applied.status) &&
      (!applied.merchant || r.merchant.includes(applied.merchant.trim())) &&
      (!applied.date || r.applyDate === applied.date),
  ),
);

// ====== 表格 ======
const columns = withEllipsis([
  { title: '序号', slotName: 'no', width: 70 },
  { title: '单据编号', dataIndex: 'no', width: 290 },
  { title: '主题', dataIndex: 'theme', width: 220, ellipsis: true, tooltip: true },
  { title: '申请类型', slotName: 'applyType', width: 100 },
  { title: '额度类型', dataIndex: 'quotaType', width: 100 },
  { title: '申请铺借额度（元）', slotName: 'amt', width: 160 },
  { title: '商家名称', dataIndex: 'merchant', width: 220, ellipsis: true, tooltip: true },
  { title: '销售组织', dataIndex: 'org', width: 140 },
  { title: '申请人', dataIndex: 'applicant', width: 90 },
  { title: '申请日期', dataIndex: 'applyDate', width: 120 },
  { title: '状态', slotName: 'status', width: 100 },
  { title: '操作', slotName: 'ops', width: 200, fixed: 'right' as const },
]);
const pagination = reactive({ current: 1, pageSize: 10, showTotal: true, showJumper: true, showPageSize: true, pageSizeOptions: [10, 20, 30, 50] });
const selectedKeys = ref<string[]>([]);

// ====== 当前操作对象 ======
const form = ref<QuotaApply>(newApply());
const current = computed(() => quotaList.find((x) => x.no === form.value.no));

function openCreate() {
  form.value = newApply();
  view.value = 'form';
}
function openEdit(r: QuotaApply) {
  form.value = deepClone(r);
  view.value = 'form';
}
function openDetail(r: QuotaApply) {
  form.value = deepClone(r);
  view.value = 'detail';
}
function openApprove(r: QuotaApply) {
  form.value = r;
  view.value = 'approve';
}
function back() {
  view.value = 'list';
}
function withdraw(r: QuotaApply) {
  Modal.confirm({
    title: '撤回申请',
    content: `确认撤回申请单 ${r.no}？撤回后状态变更为「已撤回」。`,
    onOk: () => {
      withdrawApply(r.no);
      Message.success('已撤回');
    },
  });
}

// ====== 重置 / 暂存 / 提交 ======
function resetForm() {
  const keep = form.value.no;
  form.value = newApply();
  form.value.no = keep;
  Message.success('已重置为新建状态');
}
function stash() {
  saveApply(form.value, 'draft');
  Message.success('已暂存');
  back();
}
function submit() {
  const f = form.value;
  const need: [unknown, string][] = [
    [f.theme.trim(), '请输入主题'],
    [f.applyDate, '请选择申请日期'],
    [f.accountCompany, '请选择记账公司'],
    [f.period, '请选择期间'],
    [f.org, '请选择销售组织'],
    [f.material, '请选择物料组'],
    [f.merchant, '请选择商家名称'],
    [f.credit, '请选择信用控制范围'],
    [f.quotaType, '请选择额度类型'],
    [f.scene, '请选择出样场景'],
    [f.sceneDesc.trim(), '请填写出样说明'],
    [f.applyType, '请选择是否生成上样任务'],
    [f.detailNote.trim(), '请填写样机情况说明'],
  ];
  for (const [v, msg] of need) {
    if (!v) return Message.warning(msg);
  }
  if (!f.applyAmt || f.applyAmt <= 0) return Message.warning('请填写大于 0 的申请铺借额度');
  if (!f.details.length) return Message.warning('样机明细为必填项，请至少添加一行');
  if (f.details.some((d) => !d.model.trim() || !d.storeName.trim() || !(d.qty > 0) || !(d.unit > 0))) {
    return Message.warning('样机明细为必填项，请补全每行的型号、门店名称、数量与单台金额');
  }
  const rec = saveApply(f, 'review');
  Message.success(`校验通过，已提交审批（${rec.no}）`);
  back();
}

// ====== 导出 ======
function exportList() {
  if (!filtered.value.length) return Message.warning('暂无可导出的数据');
  downloadXls(
    '样机额度申请列表.xls',
    ['单据编号', '主题', '申请类型', '额度类型', '申请铺借额度(元)', '商家名称', '销售组织', '申请人', '申请日期', '状态'],
    filtered.value.map((r) => [r.no, r.theme, r.applyType === 'yes' ? '是' : '否', r.quotaType, r.applyAmt ?? 0, r.merchant, r.org, r.applicant, r.applyDate, STATUS_TEXT[r.status]]),
  );
  Message.success(`已导出 ${filtered.value.length} 条记录`);
}
const sumOf = (r: QuotaApply) => r.details.reduce((a, d) => a + lineTotal(d), 0);
void sumOf;

const pageTitle = computed(() =>
  view.value === 'form' ? (form.value.no ? '编辑样机额度申请' : '新建样机额度申请') : view.value === 'detail' ? '查看样机额度申请' : '样机额度申请',
);
</script>

<template>
  <!-- 列表 -->
  <PageCard v-if="view === 'list'" :title="TAB">
    <template #filter>
      <FilterGrid :defs="defs" @query="doQuery" @reset="doReset">
        <template #field="{ def }">
          <a-input v-if="def.key === 'no'" v-model="draft.no" placeholder="请输入单据编号" allow-clear />
          <a-input v-else-if="def.key === 'theme'" v-model="draft.theme" placeholder="请输入主题关键词" allow-clear />
          <a-select v-else-if="def.key === 'applyType'" v-model="draft.applyType" placeholder="请选择" allow-clear>
            <a-option value="yes">是（审批完自动发起上样流程）</a-option>
            <a-option value="no">否（仅增加额度池额度）</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'quotaType'" v-model="draft.quotaType" placeholder="请选择" allow-clear>
            <a-option>临时额度</a-option>
            <a-option>固定额度</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'status'" v-model="draft.status" placeholder="请选择" allow-clear>
            <a-option v-for="(t, k) in STATUS_TEXT" :key="k" :value="k">{{ t }}</a-option>
          </a-select>
          <a-input v-else-if="def.key === 'merchant'" v-model="draft.merchant" placeholder="请输入商家名称" allow-clear />
          <a-date-picker v-else v-model="draft.date" style="width: 100%" />
        </template>
      </FilterGrid>
    </template>

    <a-space :size="8" class="pg-qa__toolbar">
      <a-button type="primary" @click="openCreate">新建申请</a-button>
      <a-button @click="exportList">导出</a-button>
    </a-space>
    <a-table
      row-key="no"
      :columns="columns"
      :data="filtered"
      :pagination="pagination"
      :row-selection="{ type: 'checkbox', showCheckedAll: true }"
      v-model:selected-keys="selectedKeys"
      :scroll="{ x: 1760 }"
      @page-change="(p: number) => (pagination.current = p)"
      @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
    >
      <template #empty>暂无符合条件的数据</template>
      <template #no="{ rowIndex }">{{ (pagination.current - 1) * pagination.pageSize + rowIndex + 1 }}</template>
      <template #applyType="{ record }">{{ record.applyType === 'yes' ? '是' : '否' }}</template>
      <template #amt="{ record }">¥{{ fmtMoney(record.applyAmt) }}</template>
      <template #status="{ record }">
        <a-tag :color="statusColor(STATUS_TEXT[record.status as QuotaStatus])">{{ STATUS_TEXT[record.status as QuotaStatus] }}</a-tag>
      </template>
      <template #ops="{ record }">
        <div class="pg-qa__ops">
          <a-link @click="openDetail(record)">查看</a-link>
          <a-link v-if="record.status === 'review'" @click="openApprove(record)">审批查看</a-link>
          <a-link v-if="record.status === 'draft'" @click="openEdit(record)">编辑</a-link>
          <a-link v-if="record.status === 'review'" status="danger" @click="withdraw(record)">撤回</a-link>
        </div>
      </template>
    </a-table>
  </PageCard>

  <!-- 新建 / 编辑 / 查看 -->
  <PageCard v-else-if="view === 'form' || view === 'detail'" :title="pageTitle" :tab-title="TAB" show-back @back="back">
    <template #actions>
      <a-space :size="8">
        <template v-if="view === 'form'">
          <a-button @click="back">取消</a-button>
          <a-button @click="resetForm">重置</a-button>
          <a-button @click="stash">暂存</a-button>
          <a-button type="primary" @click="submit">提交</a-button>
        </template>
        <a-button v-else @click="back">返回</a-button>
      </a-space>
    </template>
    <QuotaFormBody :model="form" :mode="view === 'form' ? 'edit' : 'readonly'" />
  </PageCard>

  <!-- 审批（按审批详情页模板：自带页头与灰底白卡） -->
  <ApprovePage v-else :order="current ?? form" @back="back" @done="back" />
</template>

<style scoped>
.pg-qa__toolbar {
  display: flex;
  margin-bottom: 12px;
}
.pg-qa__ops {
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
}
.pg-qa__ops :deep(.arco-link) {
  padding: 0;
}
</style>
