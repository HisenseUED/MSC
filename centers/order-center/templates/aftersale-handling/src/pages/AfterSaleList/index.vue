<script setup lang="ts">
/**
 * 平台售后订单（列表页）
 * 24 栅格筛选区（默认一行 + 展开/收起）+ 表格
 */
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import { IconDoubleDown, IconDoubleUp, IconDown, IconRefresh, IconSearch } from '@arco-iconbox/vue-pangea-mobile';
import {
  orders,
  AFTER_STATES,
  CLOSED_STATES,
  shippingSummary,
  execAction,
  executionText,
  canAudit,
  canDecide,
  canClose,
  recleanOrder,
  type AfterSale,
} from '@/data/store';
import { canCustomer, canOrder } from '@/stores/role';
import AftersaleDialogs from '@/components/AftersaleDialogs.vue';
import ShippingModal from '@/components/ShippingModal.vue';
import StatusBadge from '@/components/StatusBadge.vue';

const router = useRouter();
const dialogs = ref<InstanceType<typeof AftersaleDialogs>>();
const shipVisible = ref(false);
const shipOrder = ref<AfterSale | null>(null);
const rows = computed(() => orders);

// ===== 筛选 =====
const draft = reactive<Record<string, string>>({ keyword: '', channel: '', type: '', clean: '', state: '', ship: '' });
const applied = reactive<Record<string, string>>({ ...draft });
const filterDefs = [
  { field: 'keyword', label: '平台订单号 / 售后订单号', kind: 'input' },
  { field: 'channel', label: '渠道', kind: 'select', options: ['Shopee', 'Lazada'] },
  { field: 'type', label: '售后类型', kind: 'select', options: ['退货退款', '仅退款'] },
  { field: 'clean', label: '清洗状态', kind: 'select', options: ['清洗中', '清洗成功', '清洗失败'] },
  { field: 'state', label: '售后处理状态', kind: 'select', options: [...AFTER_STATES] },
  { field: 'ship', label: '发货进展', kind: 'select', options: ['未发货', '部分发货', '全部发货', '状态未知', '包含发货异常'] },
];

const winWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1440);
function onResize() {
  winWidth.value = window.innerWidth;
}
onMounted(() => window.addEventListener('resize', onResize));
onBeforeUnmount(() => window.removeEventListener('resize', onResize));
const filterCols = computed(() => {
  const w = winWidth.value;
  if (w >= 1600) return 6;
  if (w >= 1200) return 4;
  if (w >= 768) return 3;
  if (w >= 576) return 2;
  return 1;
});
const expanded = ref(false);
const collapsedCount = computed(() => Math.max(1, filterCols.value - 1));
const hasMore = computed(() => filterDefs.length > collapsedCount.value);
const visibleDefs = computed(() => (expanded.value ? filterDefs : filterDefs.slice(0, collapsedCount.value)));
const gridTemplate = computed(() =>
  expanded.value ? `repeat(${filterCols.value}, minmax(0, 1fr))` : `repeat(${collapsedCount.value}, minmax(0, 1fr)) auto`,
);

const pagination = reactive({ current: 1, pageSize: 10 });
function doQuery() {
  Object.assign(applied, draft);
  pagination.current = 1;
}
function doReset() {
  Object.keys(draft).forEach((k) => (draft[k] = ''));
  doQuery();
}

const filtered = computed(() =>
  rows.value.filter((r) => {
    const a = applied;
    if (a.keyword && !(r.id.includes(a.keyword) || r.orderNo.includes(a.keyword))) return false;
    if (a.channel && r.channel !== a.channel) return false;
    if (a.type && r.type !== a.type) return false;
    if (a.clean && r.clean !== a.clean) return false;
    if (a.state && r.state !== a.state) return false;
    if (a.ship && shippingSummary(r).status !== a.ship) return false;
    return true;
  }),
);

const pageData = computed(() => filtered.value.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize));

const columns = [
  { title: '渠道', dataIndex: 'channel', width: 90 },
  { title: '平台订单号', dataIndex: 'orderNo', slotName: 'orderNo', width: 170 },
  { title: '售后订单号', dataIndex: 'id', slotName: 'id', width: 210 },
  { title: '申请时间', dataIndex: 'applyTime', width: 170 },
  { title: '售后类型', dataIndex: 'type', width: 100 },
  { title: '商品', slotName: 'goods', width: 240 },
  { title: '退款金额', dataIndex: 'amount', slotName: 'amount', width: 120, align: 'right' as const },
  { title: '售后原因', dataIndex: 'reason', width: 150 },
  { title: 'MSC发货单概况', slotName: 'shipSummary', width: 190 },
  { title: '发货进展（整单）', slotName: 'shipStatus', width: 140 },
  { title: '执行动作', slotName: 'action', width: 110 },
  { title: '售后执行进度', slotName: 'progress', width: 220 },
  { title: '清洗状态', slotName: 'clean', width: 100 },
  { title: '售后处理状态', slotName: 'state', width: 120 },
  { title: '平台回传状态', slotName: 'callback', width: 180 },
  { title: '处理截止时间', dataIndex: 'deadline', width: 160 },
  { title: '剩余处理时长', dataIndex: 'remain', width: 120 },
  { title: '操作', slotName: 'ops', width: 220, fixed: 'right' as const },
];

function goDetail(r: AfterSale) {
  router.push(`/aftersale-detail/${r.id}`);
}
function openShip(r: AfterSale) {
  shipOrder.value = r;
  shipVisible.value = true;
}
function dnCount(r: AfterSale) {
  return shippingSummary(r).dns;
}
function dnCounts(r: AfterSale) {
  if (!r.forward) return '未完成正向订单关联';
  const m = new Map<string, Set<string>>();
  r.forward.lines.forEach((l) => l.packages.forEach((p) => m.set(p.status, (m.get(p.status) ?? new Set()).add(p.dn))));
  return m.size ? [...m.entries()].map(([k, v]) => `${k} ${v.size}单`).join(' · ') : '尚未创建发货单';
}
function failedDn(r: AfterSale) {
  const set = new Set<string>();
  r.forward?.lines.forEach((l) => l.packages.filter((p) => p.error).forEach((p) => set.add(p.dn)));
  return set.size;
}
function goodsText(r: AfterSale) {
  return r.items.length > 1 ? `${r.items[0].name} 等 ${r.items.length} 项` : r.items[0].name;
}
function reclean(r: AfterSale) {
  const res = recleanOrder(r);
  if (res.msg) (res.ok ? Message.success : Message.warning)(res.msg);
}
interface Op {
  key: string;
  label: string;
  danger?: boolean;
  run: () => void;
}
/** 操作列：超过 3 个时，前 2 个直接展示，其余收进「更多」下拉 */
function opsOf(r: AfterSale): Op[] {
  const ops: Op[] = [{ key: 'view', label: '查看', run: () => goDetail(r) }];
  if (showReclean(r)) ops.push({ key: 'reclean', label: '重新清洗', run: () => reclean(r) });
  if (canAudit(r, canCustomer())) {
    ops.push({ key: 'agree', label: '同意', run: () => dialogs.value?.openAudit(r, '同意申请') });
    ops.push({ key: 'reject', label: '拒绝', danger: true, run: () => dialogs.value?.openAudit(r, '拒绝申请') });
    if (r.type === '退货退款') ops.push({ key: 'change', label: '改为仅退款', run: () => dialogs.value?.openAudit(r, '仅退款') });
  }
  if (canDecide(r, canOrder())) ops.push({ key: 'decide', label: 'Make Decision', run: () => dialogs.value?.openDecision(r) });
  if (canClose(r, canCustomer() || canOrder())) ops.push({ key: 'close', label: '关闭', danger: true, run: () => dialogs.value?.openClose(r) });
  return ops;
}
const showReclean = (r: AfterSale) => r.clean === '清洗失败' && !CLOSED_STATES.includes(r.state);
</script>

<template>
  <div class="pg-list">
    <div class="pg-list__header">
      <h2 class="pg-list__title">平台售后订单</h2>
    </div>

    <div class="pg-list__body">
      <!-- 筛选区（24 栅格 + 展开收起） -->
      <div class="pg-filter-grid" :class="{ 'pg-filter-grid--collapsed': !expanded }" :style="{ gridTemplateColumns: gridTemplate }">
        <div v-for="def in visibleDefs" :key="def.field" class="pg-filter-item">
          <label>{{ def.label }}</label>
          <a-input v-if="def.kind === 'input'" v-model="draft[def.field]" allow-clear placeholder="请输入" @press-enter="doQuery" />
          <a-select v-else v-model="draft[def.field]" allow-clear placeholder="全部">
            <a-option v-for="o in def.options" :key="o" :value="o">{{ o }}</a-option>
          </a-select>
        </div>
        <div class="pg-filter-action">
          <a-link v-if="hasMore" class="pg-filter-toggle" @click="expanded = !expanded">
            {{ expanded ? '收起' : '展开' }}
            <component :is="expanded ? IconDoubleUp : IconDoubleDown" />
          </a-link>
          <a-button @click="doReset">
            <template #icon><IconRefresh /></template>
            重置
          </a-button>
          <a-button type="primary" @click="doQuery">
            <template #icon><IconSearch /></template>
            查询
          </a-button>
        </div>
      </div>

      <!-- 表格 -->
      <div class="pg-list__table-head">
        <b>售后申请</b>
        <span class="pg-list__hint">处理截止时间与剩余时长仅展示，不触发状态流转</span>
      </div>
      <div class="pg-list__table-wrap">
        <a-table
          class="pg-list__table"
          :columns="columns"
          :data="pageData"
          row-key="id"
          size="medium"
          :bordered="{ wrapper: true }"
          :scroll="{ x: 3000, y: '100%' }"
          :pagination="false"
        >
          <template #orderNo="{ record }">
            <a-link @click="openShip(record)">{{ record.orderNo }}</a-link>
          </template>
          <template #id="{ record }">
            <a-link @click="goDetail(record)">{{ record.id }}</a-link>
          </template>
          <template #goods="{ record }">
            <a-tooltip :content="goodsText(record)"><span class="pg-list__ellipsis">{{ goodsText(record) }}</span></a-tooltip>
          </template>
          <template #amount="{ record }">SGD {{ record.amount.toFixed(2) }}</template>
          <template #shipSummary="{ record }">
            <div class="pg-list__cell">
              <b>{{ record.forward ? (dnCount(record) ? `共 ${dnCount(record)} 张发货单` : '—') : '发货单信息待同步' }}</b>
              <span class="pg-list__hint">{{ dnCounts(record) }}</span>
              <a-link @click="openShip(record)">查看发货明细</a-link>
            </div>
          </template>
          <template #shipStatus="{ record }">
            <div class="pg-list__cell">
              <StatusBadge kind="ship" :value="shippingSummary(record).status" />
              <span v-if="failedDn(record)" class="pg-list__danger">{{ failedDn(record) }}单出库失败</span>
              <span class="pg-list__hint">
                {{ record.forward ? `已发 ${shippingSummary(record).sent}/${shippingSummary(record).need} 件` : '数量未知 · 请先完成订单关联' }}
              </span>
            </div>
          </template>
          <template #action="{ record }">{{ execAction(record) }}</template>
          <template #progress="{ record }">{{ executionText(record) }}</template>
          <template #clean="{ record }"><StatusBadge kind="clean" :value="record.clean" /></template>
          <template #state="{ record }"><StatusBadge kind="state" :value="record.state" /></template>
          <template #callback="{ record }">
            <StatusBadge v-if="!record.callbacks.length" kind="callback" value="无需回传" />
            <div v-for="c in record.callbacks" :key="c.action" class="pg-list__cell">
              <span><b>{{ c.action }}</b>｜<StatusBadge kind="callback" :value="c.status" /></span>
              <span v-if="c.status === '回传失败'" class="pg-list__hint">系统定时回传中</span>
            </div>
          </template>
          <template #ops="{ record }">
            <div class="pg-list__ops">
              <template v-for="(op, i) in opsOf(record)" :key="op.key">
                <a-link v-if="opsOf(record).length <= 3 || i < 2" :status="op.danger ? 'danger' : undefined" @click="op.run">{{ op.label }}</a-link>
              </template>
              <a-dropdown v-if="opsOf(record).length > 3" trigger="hover" position="bl">
                <a-link>更多<IconDown /></a-link>
                <template #content>
                  <a-doption v-for="op in opsOf(record).slice(2)" :key="op.key" :class="{ 'pg-list__danger-opt': op.danger }" @click="op.run">{{ op.label }}</a-doption>
                </template>
              </a-dropdown>
            </div>
          </template>
        </a-table>
      </div>
      <div class="pg-list__pagination">
        <span class="pg-list__total">共{{ filtered.length }}条</span>
        <a-pagination
          v-model:current="pagination.current"
          v-model:page-size="pagination.pageSize"
          :total="filtered.length"
          size="small"
          show-jumper
          show-page-size
          :page-size-options="[10, 20, 50]"
          @page-size-change="pagination.current = 1"
        />
      </div>
    </div>

    <AftersaleDialogs ref="dialogs" />
    <ShippingModal v-model:visible="shipVisible" :order="shipOrder" />
  </div>
</template>

<style scoped>
.pg-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}
.pg-list__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--color-border-2);
}
.pg-list__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
}
.pg-list__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  padding: 16px;
}

/* 筛选区：Arco 24 栅格响应式，默认一行 + 展开/收起 */
.pg-filter-grid {
  display: grid;
  padding: 12px 16px 0;
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
  flex-shrink: 0;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 0 12px;
}
.pg-filter-item {
  padding-bottom: 12px;
}
.pg-filter-item label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-filter-action {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 28px;
  padding-bottom: 12px;
}
.pg-filter-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
}
.pg-filter-grid:not(.pg-filter-grid--collapsed) .pg-filter-action {
  grid-column: -2 / -1;
}

.pg-list__table-head {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-list__hint {
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-3);
}
.pg-list__danger {
  font-size: 12px;
  color: rgb(var(--danger-6));
}

/* 表格撑满剩余高度，内部滚动 */
.pg-list__table-wrap {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.pg-list__table {
  height: 100%;
}
.pg-list__table-wrap :deep(.arco-table-container) {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.pg-list__table-wrap :deep(.arco-table-body) {
  flex: 1;
  min-height: 0;
}
.pg-list__cell .pg-list__hint,
.pg-list__cell .pg-list__danger {
  font-size: 14px;
}
.pg-list__cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}
.pg-list__ellipsis {
  display: inline-block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
.pg-list__ops {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.pg-list__danger-opt {
  color: rgb(var(--danger-6));
}

/* 分页：总数左对齐，翻页器右对齐 */
.pg-list__pagination {
  display: flex;
  flex-shrink: 0;
  align-items: center;
}
.pg-list__total {
  margin-right: auto;
  font-size: 14px;
  color: var(--color-text-1);
  white-space: nowrap;
}
</style>
