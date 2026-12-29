<script setup lang="ts">
/** 正向发货明细内容（弹窗与详情 Tab 共用） */
import { computed } from 'vue';
import { shippingSummary, type AfterSale } from '@/data/store';
import StatusBadge from '@/components/StatusBadge.vue';

const props = defineProps<{ order: AfterSale; hideAlert?: boolean }>();
const summary = computed(() => shippingSummary(props.order));
const fwd = computed(() => props.order.forward);

function lineInfo(l: NonNullable<typeof fwd.value>['lines'][number]) {
  const sent = l.packages.filter((p) => p.status === '已出库').reduce((n, p) => n + p.qty, 0);
  const alloc = l.packages.reduce((n, p) => n + p.qty, 0);
  return { sent, unsent: l.qty - sent, unallocated: l.qty - alloc };
}
const cols = [
  { title: 'MSC发货单号', dataIndex: 'dn', width: 170 },
  { title: '出库状态', dataIndex: 'status', slotName: 'status', width: 200 },
  { title: '物流状态', dataIndex: 'logistics', slotName: 'logistics', width: 110 },
  { title: '承运商 / 运单号', dataIndex: 'carrier', slotName: 'carrier', width: 180 },
  { title: '发货时间', dataIndex: 'shippedAt', width: 170 },
];
</script>

<template>
  <div class="pg-ship">
    <a-alert v-if="!hideAlert" class="pg-ship__alert">按平台订单关联的整单发货信息；已发数量按商品数量汇总，发货单去重统计。</a-alert>
    <template v-if="fwd">
      <div class="pg-ship__metrics">
        <div class="pg-ship__metric">
          <div class="pg-ship__metric-label">发货进展</div>
          <div class="pg-ship__metric-value">{{ summary.status }}</div>
        </div>
        <div class="pg-ship__metric">
          <div class="pg-ship__metric-label">需发数量</div>
          <div class="pg-ship__metric-value">{{ summary.need }}</div>
        </div>
        <div class="pg-ship__metric">
          <div class="pg-ship__metric-label">已发数量</div>
          <div class="pg-ship__metric-value">{{ summary.sent }}</div>
        </div>
        <div class="pg-ship__metric">
          <div class="pg-ship__metric-label">发货单</div>
          <div class="pg-ship__metric-value">{{ summary.dns }} 张</div>
        </div>
      </div>
      <section v-for="l in fwd.lines" :key="l.id" class="pg-ship__line">
        <div class="pg-ship__line-head">
          <b>销售订单行{{ l.id.split('-').pop() }} · {{ l.name }}</b>
          <div class="pg-ship__line-meta">
            <span class="pg-ship__muted">SKU：{{ l.sku }}</span>
            <span class="pg-ship__muted">需发 {{ l.qty }} 件 · 已发 {{ lineInfo(l).sent }} 件 · 未发 {{ lineInfo(l).unsent }} 件</span>
          </div>
        </div>
        <a-table :columns="cols" :data="l.packages" row-key="dn" :pagination="false" size="medium" :bordered="{ wrapper: true }" :scroll="{ x: 800 }">
          <template #status="{ record }">
            <StatusBadge kind="dn" :value="record.status" />
            <div v-if="record.error" class="pg-ship__error">{{ record.error }}</div>
          </template>
          <template #logistics="{ record }">
            <StatusBadge kind="dn" :value="record.logistics" />
          </template>
          <template #carrier="{ record }">
            {{ record.carrier }}<div class="pg-ship__muted">{{ record.tracking }}</div>
          </template>
        </a-table>
        <div v-if="lineInfo(l).unallocated > 0" class="pg-ship__unalloc">另有 {{ lineInfo(l).unallocated }} 件待分配发货单</div>
      </section>
    </template>
    <a-result v-else status="info" title="暂无法获取发货信息">
      <template #subtitle>尚未同步发货信息或正向订单尚未关联，不能据此判断未发货或不存在发货单。</template>
    </a-result>
  </div>
</template>

<style scoped>
.pg-ship__alert {
  margin-bottom: 12px;
}
.pg-ship__metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}
.pg-ship__metric {
  padding: 12px 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.pg-ship__metric-label {
  margin-bottom: 4px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-ship__metric-value {
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
}
.pg-ship__line {
  margin-bottom: 16px;
}
.pg-ship__line-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  color: var(--color-text-1);
}
.pg-ship__line-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.pg-ship__muted {
  color: var(--color-text-3);
  font-size: 12px;
}
.pg-ship__error {
  margin-top: 4px;
  color: rgb(var(--danger-6));
  font-size: 12px;
}
.pg-ship__unalloc {
  margin-top: 8px;
  color: rgb(var(--warning-6));
  font-size: 12px;
}
</style>
