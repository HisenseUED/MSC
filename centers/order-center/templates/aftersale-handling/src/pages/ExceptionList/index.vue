<script setup lang="ts">
/**
 * 订单接入异常（列表页，2 个 Tab：平台订单异常 / 售后订单异常）
 */
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { Message } from '@arco-design/web-vue';
import { useRouter } from 'vue-router';
import StatusBadge from '@/components/StatusBadge.vue';
import FieldGrid from '@/components/FieldGrid.vue';
import { IconRefresh, IconSearch, IconDoubleDown, IconDoubleUp } from '@arco-iconbox/vue-pangea-mobile';
import { orders, recleanOrder, stageOfException } from '@/data/store';
import {
  platformExceptions,
  exceptionStageOptions,
  exceptionGoods,
} from '@/data/mock';

const router = useRouter();
const activeTab = ref('platform');

// ===== 筛选（24 栅格 + 展开收起） =====
const draft = reactive<Record<string, any>>({ orderNo: '', channel: '', stage: '', reason: '', status: '', range: [] });
const applied = reactive<Record<string, any>>({ ...draft });
const filterDefs = [
  { field: 'orderNo', label: '订单号', kind: 'input' },
  { field: 'channel', label: '渠道', kind: 'select', options: ['Shopee', 'Lazada'] },
  { field: 'stage', label: '异常环节', kind: 'select', options: exceptionStageOptions },
  { field: 'reason', label: '异常原因', kind: 'input' },
  { field: 'status', label: '处理状态', kind: 'select', options: ['待处理', '补偿中', '结果待确认', '已恢复', '无需处理'] },
  { field: 'range', label: '异常进入时间', kind: 'range' },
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
function doQuery() {
  Object.assign(applied, { ...draft });
}
function doReset() {
  Object.assign(draft, { orderNo: '', channel: '', stage: '', reason: '', status: '', range: [] });
  doQuery();
}
function match(r: any) {
  const a = applied;
  if (a.orderNo && !(r.orderNo.includes(a.orderNo) || r.afterNo.includes(a.orderNo))) return false;
  if (a.channel && !String(r.channel ?? r.shop).startsWith(a.channel)) return false;
  if (a.stage && r.stage !== a.stage) return false;
  if (a.reason && !r.reason.includes(a.reason)) return false;
  if (a.status && r.status !== a.status) return false;
  return true;
}
const platformRows = computed(() => platformExceptions.filter(match));
const aftersaleAll = computed(() => {
  const rows: any[] = [];
  orders.forEach((o) => {
    if (o.clean === '清洗失败' || o.recovered) {
      rows.push({
        id: `AE-${o.id}`,
        order: o,
        stage: o.recovered ? '售后主单字段清洗失败' : stageOfException(o.exceptionType),
        reason: o.recovered ? '重新清洗成功，异常已恢复' : o.failReason,
        shop: `${o.channel} / ${o.shop}`,
        channel: o.channel,
        orderNo: o.orderNo,
        afterNo: o.id,
        type: o.type,
        retry: o.manualCleanCount,
        time: o.applyTime,
        status: o.recovered ? '已恢复' : '待处理',
      });
    }
    if (o.state === '撤回售后失败') {
      rows.push({
        id: `AW-${o.id}`,
        order: o,
        stage: '撤回售后异常',
        reason: '买家撤回售后申请，但售后已 Make Decision 进入执行，撤回失败；不暂停或回滚原路线',
        shop: `${o.channel} / ${o.shop}`,
        channel: o.channel,
        orderNo: o.orderNo,
        afterNo: o.id,
        type: o.type,
        retry: 0,
        time: o.applyTime,
        status: '无需处理',
      });
    }
  });
  return rows;
});
const aftersaleRows = computed(() => aftersaleAll.value.filter(match));

// ===== 表格列 =====
const platformCols = [
  { title: '异常环节', dataIndex: 'stage', width: 170 },
  { title: '异常原因', dataIndex: 'reason', width: 240, ellipsis: true, tooltip: true },
  { title: '平台订单号', dataIndex: 'orderNo', width: 160 },
  { title: '售后订单号', dataIndex: 'afterNo', width: 120 },
  { title: '渠道', dataIndex: 'channel', width: 90 },
  { title: '渠道细分', dataIndex: 'subChannel', width: 120 },
  { title: '国家', dataIndex: 'country', width: 90 },
  { title: '渠道店铺', dataIndex: 'shop', width: 190 },
  { title: '平台订单类型', dataIndex: 'orderType', width: 120 },
  { title: '转单状态', dataIndex: 'transfer', width: 110 },
  { title: '处理状态', dataIndex: 'status', slotName: 'status', width: 120 },
  { title: '销售组织', dataIndex: 'org', width: 100 },
  { title: '销售店铺', dataIndex: 'sellShop', width: 140 },
  { title: '异常进入时间', dataIndex: 'time', width: 170 },
  { title: '操作', slotName: 'ops', width: 150, fixed: 'right' as const },
];
const aftersaleCols = [
  { title: '异常环节', dataIndex: 'stage', width: 170 },
  { title: '异常原因', dataIndex: 'reason', width: 300, ellipsis: true, tooltip: true },
  { title: '渠道 / 店铺', dataIndex: 'shop', width: 220 },
  { title: '原订单号', dataIndex: 'orderNo', width: 160 },
  { title: '售后订单号', dataIndex: 'afterNo', width: 210 },
  { title: '售后类型', dataIndex: 'type', width: 100 },
  { title: '自动补拉次数', dataIndex: 'retry', width: 120 },
  { title: '异常进入时间', dataIndex: 'time', width: 170 },
  { title: '处理状态', dataIndex: 'status', slotName: 'status', width: 120 },
  { title: '操作', slotName: 'ops', width: 150, fixed: 'right' as const },
];
const goodsCols = [
  { title: '平台行号', dataIndex: 'line', width: 90 },
  { title: '商品名称', dataIndex: 'name', width: 220 },
  { title: '平台商品 ID', dataIndex: 'pid', width: 120 },
  { title: '规格 ID', dataIndex: 'sid', width: 90 },
  { title: '渠道 SKU', dataIndex: 'sku', width: 120 },
  { title: '销售型号', dataIndex: 'model', width: 100 },
  { title: '数量', dataIndex: 'qty', width: 70 },
  { title: '单位', dataIndex: 'unit', width: 70 },
  { title: '行金额', dataIndex: 'amount', width: 100 },
  { title: '映射状态', dataIndex: 'mapping', slotName: 'mapping', width: 100 },
];

// ===== 详情弹窗 =====
const detailVisible = ref(false);
const current = ref<any>(null);
function openDetail(r: any) {
  current.value = r;
  detailVisible.value = true;
}
function reprocess(r = current.value) {
  if (!r) return;
  if (r.stage === '转单处理异常') {
    r.status = '结果待确认';
    r.transfer = '结果待确认';
    Message.info('已发起结果查询，确认创建结果后再决定是否重试');
  } else {
    r.status = '已恢复';
    r.transfer = '待转单';
    Message.success('重新处理成功，异常已恢复');
  }
  detailVisible.value = false;
}
function rerun(r: any) {
  const res = recleanOrder(r.order);
  if (res.msg) (res.ok ? Message.success : Message.warning)(res.msg);
}
</script>

<template>
  <div class="pg-exc">
    <div class="pg-exc__header">
      <div>
        <h2 class="pg-exc__title">订单接入异常管理</h2>
        <div class="pg-exc__sub">集中查看平台订单与售后订单的接入、清洗、关联和转单异常。</div>
      </div>
      <a-button size="small" @click="Message.success('列表已刷新')">
        <template #icon><IconRefresh /></template>
        刷新列表
      </a-button>
    </div>

    <div class="pg-exc__body">
      <div class="pg-filter-grid" :class="{ 'pg-filter-grid--collapsed': !expanded }" :style="{ gridTemplateColumns: gridTemplate }">
        <div v-for="def in visibleDefs" :key="def.field" class="pg-filter-item">
          <label>{{ def.label }}</label>
          <a-input v-if="def.kind === 'input'" v-model="draft[def.field]" allow-clear placeholder="请输入" @press-enter="doQuery" />
          <a-range-picker v-else-if="def.kind === 'range'" v-model="draft[def.field]" style="width: 100%" />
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

      <a-tabs v-model:active-key="activeTab">
        <a-tab-pane key="platform" :title="`平台订单异常 ${platformRows.length}`">
          <a-table :columns="platformCols" :data="platformRows" row-key="id" size="medium" :bordered="{ wrapper: true }" :scroll="{ x: 2200 }" :pagination="{ showTotal: true, size: 'small', showJumper: true, showPageSize: true }">
            <template #status="{ record }">
              <StatusBadge kind="exc" :value="record.status" />
            </template>
            <template #ops="{ record }">
              <a-space :size="4">
                <a-link @click="openDetail(record)">详情</a-link>
                <a-link v-if="!['已恢复', '无需处理'].includes(record.status)" @click="reprocess(record)">重新处理</a-link>
              </a-space>
            </template>
          </a-table>
        </a-tab-pane>

        <a-tab-pane key="aftersale" :title="`售后订单异常 ${aftersaleRows.length}`">
          <a-table :columns="aftersaleCols" :data="aftersaleRows" row-key="id" size="medium" :bordered="{ wrapper: true }" :scroll="{ x: 1600 }" :pagination="{ showTotal: true, size: 'small', showJumper: true, showPageSize: true }">
            <template #status="{ record }">
              <StatusBadge kind="exc" :value="record.status" />
            </template>
            <template #ops="{ record }">
              <a-space :size="4">
                <a-link @click="router.push(`/aftersale-detail/${record.afterNo}`)">查看</a-link>
                <a-link v-if="record.status === '待处理'" @click="rerun(record)">重新清洗</a-link>
              </a-space>
            </template>
          </a-table>
        </a-tab-pane>
      </a-tabs>
    </div>

    <a-modal v-model:visible="detailVisible" title="平台订单异常详情" :width="1000" modal-class="pg-modal" title-align="start" align-center :footer="false">
      <template v-if="current">
        <div class="pg-exc__sec pg-exc__sec--first">异常数据定位</div>
        <FieldGrid
          :items="[
            { label: '异常环节', value: current.stage },
            { label: '平台订单号', value: current.orderNo },
            { label: '渠道店铺', value: current.shop },
            { label: '异常原因', value: current.reason },
            { label: '处理状态', value: current.status },
            { label: '异常进入时间', value: current.time },
          ]"
        >
          <template #处理状态><StatusBadge kind="exc" :value="current.status" /></template>
        </FieldGrid>
        <div class="pg-exc__sec">订单商品明细</div>
        <a-table :columns="goodsCols" :data="exceptionGoods" row-key="line" :pagination="false" size="medium" :bordered="{ wrapper: true }" :scroll="{ x: 900 }">
          <template #mapping="{ record }">
            <StatusBadge kind="dn" :value="record.mapping" />
          </template>
        </a-table>
        <div class="pg-exc__footer">
          <a-button @click="detailVisible = false">关闭</a-button>
          <a-button type="primary" :disabled="['已恢复', '无需处理'].includes(current.status)" @click="reprocess()">重新处理</a-button>
        </div>
      </template>
    </a-modal>
  </div>
</template>

<style scoped>
.pg-exc {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: auto;
  background: var(--color-bg-1);
}
.pg-exc__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--color-border-2);
}
.pg-exc__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
}
.pg-exc__sub {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-exc__body {
  padding: 16px;
}
/* 标题与说明文字间距 8px */
.pg-exc__muted {
  color: var(--color-text-3);
  font-size: 12px;
}
.pg-exc__sec {
  margin: 20px 0 12px;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-exc__sec.pg-exc__sec--first {
  margin-top: 0;
}
.pg-exc__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
}
.pg-filter-grid {
  display: grid;
  padding: 12px 16px 0;
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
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
</style>
