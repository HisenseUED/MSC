<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/**
 * 自有渠道样机盘点（任务列表 + 新建任务整页）
 * 筛选栅格 + 看板总览 + 任务表格 + 门店盘点明细弹窗；点「新建」切换到整页表单。
 */
import { computed, reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconFileProtect, IconStorage, IconCheckCircle, IconExclamationCircle } from '@arco-iconbox/vue-pangea-mobile';
import PageCard from '@/components/PageCard.vue';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import KpiCards, { type KpiItem } from '@/components/KpiCards.vue';
import DetailModal from './DetailModal.vue';
import NewTaskForm from './NewTaskForm.vue';
import { INV_FILTER_OPTIONS as OPT, invStatusOf, invTasks, type InvStatus, type InvTask } from '@/data/inventory';
import { progressOf, slash } from '@/data/mock';
import { downloadXls } from '@/utils/export';
import { statusColor } from '@/utils/statusTag';

const view = ref<'list' | 'new'>('list');

// ====== 筛选 ======
const defs: FilterDef[] = [
  { key: 'mc', label: '营销中心' },
  { key: 'office', label: '办事处' },
  { key: 'store', label: '门店' },
  { key: 'group', label: '物料组' },
  { key: 'series', label: '产品系列' },
  { key: 'model', label: '型号' },
  { key: 'loan', label: '是否铺借' },
  { key: 'status', label: '任务状态' },
  { key: 'range', label: '任务时间' },
];
type MultiKey = 'mc' | 'office' | 'store' | 'group' | 'series' | 'model' | 'loan' | 'status';
interface Filter extends Record<MultiKey, string[]> {
  range: string[];
}
const empty = (): Filter => ({ mc: [], office: [], store: [], group: [], series: [], model: [], loan: [], status: [], range: [] });
const draft = reactive<Filter>(empty());
const applied = reactive<Filter>(empty());

function doQuery() {
  Object.assign(applied, JSON.parse(JSON.stringify(draft)));
  pagination.current = 1;
}
function doReset() {
  Object.assign(draft, empty());
  Object.assign(applied, empty());
  pagination.current = 1;
  Message.success('已重置查询条件，列表已恢复');
}
const hit = (sel: string[], vals: string[]) => !sel.length || vals.some((v) => sel.includes(v));

const filtered = computed(() => {
  const [s1, s2] = applied.range;
  return invTasks.filter((t) => {
    if (!hit(applied.mc, t.mcs)) return false;
    if (!hit(applied.office, t.offices)) return false;
    if (!hit(applied.store, t.stores)) return false;
    if (!hit(applied.group, t.group.split('、'))) return false;
    if (!hit(applied.series, [t.series])) return false;
    if (!hit(applied.model, t.models)) return false;
    if (!hit(applied.loan, [t.loan])) return false;
    if (!hit(applied.status, [invStatusOf(t)])) return false;
    if (s1 && t.end < s1) return false;
    if (s2 && t.start > s2) return false;
    return true;
  });
});

// ====== 看板总览（选了任务时间则按区间统计并隐藏说明）======
const timeActive = computed(() => applied.range.length > 0);
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const kpis = computed<KpiItem[]>(() => {
  let v: (string | number)[] = [28, '2,846', '92.3', 156];
  if (timeActive.value) {
    const stores = filtered.value.reduce((a, t) => a + t.total, 0);
    const done = filtered.value.reduce((a, t) => a + t.done, 0);
    const diff = filtered.value.reduce((a, t) => a + t.diff, 0);
    v = [filtered.value.length, fmt(stores), stores ? ((done / stores) * 100).toFixed(1) : '0.0', fmt(diff)];
  }
  return [
    { key: 'task', label: '盘点任务', value: v[0], unit: '个', accent: '#00aaa6', icon: IconFileProtect, sub: '本月1日至当日新建的盘点任务总数，按任务创建时间归属。' },
    { key: 'store', label: '涉及门店数', value: v[1], unit: '家', accent: '#165dff', icon: IconStorage, sub: '本月盘点任务所选门店总数，按门店CIS编码去重。' },
    { key: 'rate', label: '盘点完成率', value: v[2], unit: '%', accent: '#722ed1', icon: IconCheckCircle, sub: '已完成盘点门店数 ÷ 涉及门店数；门店内样机全部盘点完成，方计为已完成。' },
    { key: 'diff', label: '待处理差异', value: v[3], unit: '条', accent: '#f53f3f', icon: IconExclamationCircle, sub: '信天翁APP回传的本月1日至当日差异记录中，仍未反馈差异原因的条数合计。' },
  ];
});

// ====== 表格 ======
const columns = withEllipsis([
  { title: '任务编号', dataIndex: 'id', width: 130 },
  { title: '任务名称', dataIndex: 'name', width: 260, ellipsis: true, tooltip: true },
  { title: '任务状态', slotName: 'status', width: 100 },
  { title: '开始时间', slotName: 'start', width: 120 },
  { title: '结束时间', slotName: 'end', width: 120 },
  { title: '时间进度', slotName: 'progress', width: 150 },
  { title: '已完成', dataIndex: 'done', width: 90 },
  { title: '总量', dataIndex: 'total', width: 90 },
  { title: '任务进度', slotName: 'rate', width: 100 },
  { title: '任务备注', dataIndex: 'remark', width: 120 },
  { title: '操作', slotName: 'actions', width: 80, fixed: 'right' as const },
]);
const pagination = reactive({ current: 1, pageSize: 10, showTotal: true, showJumper: true, showPageSize: true, pageSizeOptions: [10, 20, 30, 50] });
const selectedKeys = ref<string[]>([]);
const rate = (t: InvTask) => (t.total ? ((t.done / t.total) * 100).toFixed(1) + '%' : '0.0%');

const detailRef = ref<InstanceType<typeof DetailModal>>();

function exportList() {
  if (!filtered.value.length) return Message.warning('暂无可导出的数据');
  downloadXls(
    '自有渠道样机盘点任务.xls',
    ['任务编号', '任务名称', '任务状态', '开始时间', '结束时间', '时间进度', '已完成', '总量', '任务进度', '任务备注'],
    filtered.value.map((t) => [t.id, t.name, invStatusOf(t), t.start, t.end, progressOf(t).label, t.done, t.total, rate(t), t.remark]),
  );
  Message.success(`已导出 ${filtered.value.length} 条盘点任务`);
}
function onSubmitted() {
  view.value = 'list';
  pagination.current = 1;
}
</script>

<template>
  <NewTaskForm v-if="view === 'new'" @back="view = 'list'" @submitted="onSubmitted" />
  <PageCard v-else title="自有渠道样机盘点">
    <template #filter>
      <FilterGrid :defs="defs" @query="doQuery" @reset="doReset">
        <template #field="{ def }">
          <a-range-picker v-if="def.key === 'range'" v-model="draft.range" style="width: 100%" />
          <a-select v-else v-model="(draft as any)[def.key]" multiple allow-clear allow-search :max-tag-count="1" placeholder="请选择">
            <a-option v-for="o in (OPT as any)[def.key]" :key="o" :value="o">{{ o }}</a-option>
          </a-select>
        </template>
      </FilterGrid>
    </template>

    <template #kpi>
      <KpiCards :items="kpis" :hide-sub="timeActive" />
    </template>

    <a-space :size="8" class="pg-inv__toolbar">
      <a-button type="primary" @click="view = 'new'">新建</a-button>
      <a-button @click="exportList">导出</a-button>
    </a-space>
    <a-table
      row-key="id"
      :columns="columns"
      :data="filtered"
      :pagination="pagination"
      :row-selection="{ type: 'checkbox', showCheckedAll: true }"
      v-model:selected-keys="selectedKeys"
      :scroll="{ x: 1500 }"
      @page-change="(p: number) => (pagination.current = p)"
      @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
    >
      <template #empty>暂无数据</template>
      <template #status="{ record }"><a-tag :color="statusColor(invStatusOf(record))">{{ invStatusOf(record) }}</a-tag></template>
      <template #start="{ record }">{{ slash(record.start) }}</template>
      <template #end="{ record }">{{ slash(record.end) }}</template>
      <template #progress="{ record }">
        <div class="pg-inv__prog">
          <a-progress :percent="progressOf(record).pct / 100" :show-text="false" size="small" :color="progressOf(record).ended ? 'var(--color-fill-4)' : undefined" class="pg-inv__bar" />
          <span class="pg-inv__prog-text">{{ progressOf(record).label }}</span>
        </div>
      </template>
      <template #rate="{ record }">{{ rate(record) }}</template>
      <template #actions="{ record }"><a-link @click="detailRef?.open(record.id)">查看</a-link></template>
    </a-table>

    <template #extra>
      <DetailModal ref="detailRef" />
    </template>
  </PageCard>
</template>

<style scoped>
.pg-inv__toolbar {
  display: flex;
  margin-bottom: 12px;
}
.pg-inv__prog {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-inv__bar {
  flex: 1;
  min-width: 60px;
}
.pg-inv__prog-text {
  width: 48px;
  font-size: 12px;
  color: var(--color-text-2);
}
</style>
