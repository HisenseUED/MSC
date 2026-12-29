<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/**
 * 自有渠道新品认购（任务列表页）
 * 筛选栅格 + 看板总览 + 任务表格 + 门店查看 / 新品查看 / 撤回 / 编辑 / 删除 / 新建
 */
import { computed, reactive, ref } from 'vue';
import { Message, Modal } from '@arco-design/web-vue';
import {
  IconArrowRise,
  IconClockCircle,
  IconExclamationCircle,
  IconStorage,
  IconSync,
} from '@arco-iconbox/vue-pangea-mobile';
import PageCard from '@/components/PageCard.vue';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import KpiCards, { type KpiItem } from '@/components/KpiCards.vue';
import StoreDetailModal from './StoreDetailModal.vue';
import ProductInfoModal from './ProductInfoModal.vue';
import TaskEditDrawer from './TaskEditDrawer.vue';
import { MODEL_LIST, SERIES_LIST, progressOf, revertToDraft, removeTask, slash, tasks } from '@/data/mock';
import type { Task, TaskStatus } from '@/data/types';
import { downloadXls } from '@/utils/export';
import { statusColor } from '@/utils/statusTag';

// ====== 筛选 ======
const defs: FilterDef[] = [
  { key: 'id', label: '任务单号' },
  { key: 'model', label: '产品型号' },
  { key: 'series', label: '产品系列' },
  { key: 'range', label: '有效期时间' },
  { key: 'status', label: '任务状态' },
];
const statusOptions: TaskStatus[] = ['已提交', '已审批', '暂存', '已开始', '已结束'];

interface Filter {
  id: string;
  model: string;
  series: string;
  range: string[];
  status: string;
}
const emptyFilter = (): Filter => ({ id: '', model: '', series: '', range: [], status: '' });
const draft = reactive<Filter>(emptyFilter());
const applied = reactive<Filter>(emptyFilter());

function doQuery() {
  Object.assign(applied, { ...draft, range: [...draft.range] });
  pagination.current = 1;
}
function doReset() {
  Object.assign(draft, emptyFilter());
  Object.assign(applied, emptyFilter());
  pagination.current = 1;
  Message.success('已重置筛选项');
}

const filtered = computed(() => {
  const q = applied.id.trim().toLowerCase();
  const [ds, de] = applied.range;
  return tasks.filter((t) => {
    if (q && !t.id.toLowerCase().includes(q)) return false;
    if (applied.status && t.status !== applied.status) return false;
    if (applied.model && !t.stores.some((x) => x.model === applied.model)) return false;
    if (applied.series && t.prod.series !== applied.series) return false;
    if (ds && t.start < ds) return false;
    if (de && t.end > de) return false;
    return true;
  });
});

// ====== 看板总览 ======
const kpis: KpiItem[] = [
  { key: 'run', label: '进行中认购活动', value: 8, accent: '#00aaa6', icon: IconSync, sub: '默认显示本月 1 日至当日的新品认购任务数量' },
  { key: 'stores', label: '累计认购门店', value: 1248, accent: '#165dff', icon: IconStorage, sub: '默认显示本月 1 日至当日已完成认购的门店数量' },
  { key: 'pending', label: '待确认认购门店', value: 126, accent: '#ff7d00', icon: IconExclamationCircle, sub: '默认显示本月 1 日至当日的未完成认购的门店数量' },
  { key: 'rate', label: '认购转化率', value: '72.5%', accent: '#722ed1', icon: IconArrowRise, sub: '默认显示本月 1 日至当日的「已完成认购门店数量 ÷ 门店数量」计算' },
  { key: 'plant', label: '待上样提醒', value: 34, accent: '#f53f3f', icon: IconClockCircle, sub: '默认显示本月 1 日至当日的未完成新品上样的门店数量' },
];
/** 选了有效期时间范围时隐藏「默认显示本月…」说明 */
const hideKpiSub = computed(() => applied.range.length > 0);

// ====== 表格 ======

const columns = withEllipsis([
  { title: '序号', slotName: 'index', width: 70 },
  { title: '任务单号', dataIndex: 'id', width: 160 },
  { title: '产品型号', slotName: 'model', width: 130 },
  { title: '产品系列', slotName: 'series', width: 150 },
  { title: '有效期时间', slotName: 'valid', width: 200 },
  { title: '时间进度', slotName: 'progress', width: 150 },
  { title: '门店数量', slotName: 'storeCnt', width: 90 },
  { title: '新品认购数量', slotName: 'qty', width: 120 },
  { title: '已完成认购门店数量', slotName: 'subCnt', width: 160 },
  { title: '认购完成率', slotName: 'subRate', width: 110 },
  { title: '已完成上样门店数量', slotName: 'plantCnt', width: 160 },
  { title: '上样完成率', slotName: 'plantRate', width: 110 },
  { title: '认购任务状态', slotName: 'status', width: 120 },
  { title: '操作', slotName: 'actions', width: 250, fixed: 'right' as const },
]);

const pagination = reactive({
  current: 1,
  pageSize: 10,
  showTotal: true,
  showJumper: true,
  showPageSize: true,
  pageSizeOptions: [10, 20, 30, 50],
});
const selectedKeys = ref<string[]>([]);

function stat(t: Task) {
  const n = t.stores.length;
  const sd = t.stores.filter((x) => x.subTime).length;
  const pd = t.stores.filter((x) => x.plantTime).length;
  return {
    n,
    qty: t.stores.reduce((a, x) => a + (x.subQty || 0), 0),
    sd,
    pd,
    sr: n ? Math.round((sd / n) * 100) : 0,
    pr: n ? Math.round((pd / n) * 100) : 0,
  };
}

// ====== 操作 ======
const detailRef = ref<InstanceType<typeof StoreDetailModal>>();
const productRef = ref<InstanceType<typeof ProductInfoModal>>();
const drawerRef = ref<InstanceType<typeof TaskEditDrawer>>();

function withdraw(t: Task, kind: '审批' | '认购') {
  Modal.confirm({
    title: `撤回${kind}`,
    content: `确认撤回任务 ${t.id} 的${kind}？撤回后任务将转为暂存。`,
    onOk: () => {
      revertToDraft(t.id);
      Message.success(`已撤回${kind}，任务 ${t.id} 转为暂存`);
    },
  });
}
function del(t: Task) {
  Modal.confirm({
    title: '删除任务',
    content: `确认删除任务 ${t.id}？删除后不可恢复。`,
    okButtonProps: { status: 'danger' },
    onOk: () => {
      removeTask(t.id);
      Message.success(`已删除任务 ${t.id}`);
    },
  });
}
function onSaved(t: Task) {
  Message.success(`任务 ${t.id} 已${t.flow === '暂存' ? '暂存' : '提交'}`);
}

function exportList() {
  const rows = filtered.value;
  if (!rows.length) {
    Message.warning('暂无可导出的数据');
    return;
  }
  const cols = ['任务单号', '产品型号', '产品系列', '有效期时间', '时间进度', '门店数量', '新品认购数量', '已完成认购门店数量', '认购完成率', '已完成上样门店数量', '上样完成率', '认购任务状态'];
  downloadXls(
    '自有渠道新品认购任务.xls',
    cols,
    rows.map((t) => {
      const s = stat(t);
      return [t.id, t.prod.model, t.prod.series, `${slash(t.start)} 至 ${slash(t.end)}`, progressOf(t).label, s.n + ' 家', s.qty + ' 台', s.sd + ' 家', s.sr + '%', s.pd + ' 家', s.pr + '%', t.status];
    }),
  );
  Message.success(`已导出 ${rows.length} 条认购任务`);
}
</script>

<template>
  <PageCard title="自有渠道新品认购">
    <template #filter>
      <FilterGrid :defs="defs" @query="doQuery" @reset="doReset">
        <template #field="{ def }">
          <a-input v-if="def.key === 'id'" v-model="draft.id" placeholder="请输入任务单号" allow-clear @press-enter="doQuery" />
          <a-select v-else-if="def.key === 'model'" v-model="draft.model" placeholder="请选择" allow-clear allow-search>
            <a-option v-for="m in MODEL_LIST" :key="m" :value="m">{{ m }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'series'" v-model="draft.series" placeholder="请选择" allow-clear allow-search>
            <a-option v-for="s in SERIES_LIST" :key="s" :value="s">{{ s }}</a-option>
          </a-select>
          <a-range-picker v-else-if="def.key === 'range'" v-model="draft.range" style="width: 100%" />
          <a-select v-else v-model="draft.status" placeholder="请选择" allow-clear>
            <a-option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</a-option>
          </a-select>
        </template>
      </FilterGrid>
    </template>

    <template #kpi>
      <KpiCards :items="kpis" :hide-sub="hideKpiSub" />
    </template>

    <a-space :size="8" class="pg-sub__toolbar">
      <a-button type="primary" @click="drawerRef?.open()">新建样机认购</a-button>
      <a-button @click="exportList">导出</a-button>
    </a-space>
    <a-table
      row-key="id"
      :columns="columns"
      :data="filtered"
      :pagination="pagination"
      :row-selection="{ type: 'checkbox', showCheckedAll: true }"
      v-model:selected-keys="selectedKeys"
      :scroll="{ x: 2300 }"
      @page-change="(p: number) => (pagination.current = p)"
      @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
    >
      <template #empty>暂无符合条件的认购任务</template>
      <template #index="{ rowIndex }">{{ (pagination.current - 1) * pagination.pageSize + rowIndex + 1 }}</template>
      <template #model="{ record }">{{ record.prod.model || '—' }}</template>
      <template #series="{ record }">{{ record.prod.series || '—' }}</template>
      <template #valid="{ record }">{{ slash(record.start) }} 至 {{ slash(record.end) }}</template>
      <template #progress="{ record }">
        <div class="pg-sub__prog">
          <a-progress
            :percent="progressOf(record).pct / 100"
            :show-text="false"
            size="small"
            :color="progressOf(record).ended ? 'var(--color-fill-4)' : undefined"
            class="pg-sub__bar"
          />
          <span class="pg-sub__prog-text">{{ progressOf(record).label }}</span>
        </div>
      </template>
      <template #storeCnt="{ record }">{{ stat(record).n }} 家</template>
      <template #qty="{ record }">{{ stat(record).qty }} 台</template>
      <template #subCnt="{ record }">{{ stat(record).sd }} 家</template>
      <template #subRate="{ record }"><span class="pg-sub__rate">{{ stat(record).sr }}%</span></template>
      <template #plantCnt="{ record }">{{ stat(record).pd }} 家</template>
      <template #plantRate="{ record }"><span class="pg-sub__rate">{{ stat(record).pr }}%</span></template>
      <template #status="{ record }">
        <a-tag :color="statusColor(record.status)">{{ record.status }}</a-tag>
      </template>
      <template #actions="{ record }">
        <div class="pg-sub__ops">
          <a-link @click="detailRef?.open(record)">门店查看</a-link>
          <a-link @click="productRef?.open(record)">新品查看</a-link>
          <a-link v-if="record.status === '已提交' || record.status === '已审批'" @click="withdraw(record, '审批')">审批撤回</a-link>
          <a-link v-if="record.status === '已开始' || record.status === '已结束'" @click="withdraw(record, '认购')">认购撤回</a-link>
          <template v-if="record.status === '暂存'">
            <a-link @click="drawerRef?.open(record)">编辑</a-link>
            <a-link status="danger" @click="del(record)">删除</a-link>
          </template>
        </div>
      </template>
    </a-table>

    <template #extra>
      <StoreDetailModal ref="detailRef" @view-product="(t) => productRef?.open(t)" />
      <ProductInfoModal ref="productRef" />
      <TaskEditDrawer ref="drawerRef" @saved="onSaved" />
    </template>
  </PageCard>
</template>

<style scoped>
.pg-sub__toolbar {
  display: flex;
  margin-bottom: 12px;
}
.pg-sub__prog {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-sub__bar {
  flex: 1;
  min-width: 60px;
}
.pg-sub__prog-text {
  width: 48px;
  font-size: 12px;
  color: var(--color-text-2);
}
.pg-sub__rate {
  color: var(--color-text-1);
}
.pg-sub__ops {
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
}
.pg-sub__ops :deep(.arco-link) {
  padding: 0;
}
</style>
