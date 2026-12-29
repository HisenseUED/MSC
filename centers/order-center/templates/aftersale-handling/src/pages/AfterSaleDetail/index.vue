<script setup lang="ts">
/**
 * 售后详情：状态条 + 决策引导 + 5 个 Tab + 审核/关闭/Make Decision/发货明细弹窗
 */
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import { IconLeft } from '@arco-iconbox/vue-pangea-mobile';
import {
  orders,
  ROUTE_LIBRARY,
  DEFAULT_STEPS,
  shippingSummary,
  executionText,
  roleOfCurrent,
  canAudit,
  canDecide,
  canClose,
  recleanOrder,
  rawPayload,
  stageOfException,
  CLOSED_STATES,
} from '@/data/store';
import { canCustomer, canOrder } from '@/stores/role';
import AftersaleDialogs from '@/components/AftersaleDialogs.vue';
import ShippingDetail from '@/components/ShippingDetail.vue';
import ShippingModal from '@/components/ShippingModal.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import FieldGrid from '@/components/FieldGrid.vue';

const route = useRoute();
const router = useRouter();
const dialogs = ref<InstanceType<typeof AftersaleDialogs>>();
const o = computed(() => orders.find((r) => r.id === route.params.id) ?? orders[0]);
const activeTab = ref('base');
const groupKeys = ref(['rel', 'buyer', 'exec', 'msc', 'exc']);
const shipVisible = ref(false);

const summary = computed(() => shippingSummary(o.value));
const returnLabel = computed(() => (o.value.channel === 'Shopee' ? 'Shopee Return SN' : 'Lazada Reverse Order'));

// ===== 基础信息 =====
const baseData = computed(() => [
  { label: '售后订单号', value: o.value.id },
  { label: '渠道 / 店铺', value: `${o.value.channel} / ${o.value.shop}` },
  { label: '平台订单号', value: o.value.orderNo },
  { label: returnLabel.value, value: o.value.returnSn },
  { label: '正向订单关联', value: o.value.forward ? '已关联' : '未关联' },
  { label: '销售订单号', value: o.value.forward?.salesNo ?? '—' },
]);
const buyerData = computed(() => [
  { label: '售后类型', value: o.value.type + (o.value.changedToRefund ? '（客服由退货退款改为仅退款）' : '') },
  { label: '申请时间', value: o.value.applyTime },
  { label: '申请退款金额', value: `SGD ${o.value.amount.toFixed(2)}` },
  { label: '售后原因', value: o.value.reason },
  { label: '处理截止时间', value: o.value.deadline },
  { label: '剩余处理时长', value: o.value.remain },
  ...(o.value.decisionRefund ? [{ label: '决策退款金额', value: `SGD ${o.value.decisionRefund.toFixed(2)}` }] : []),
  ...(o.value.rejectRemark ? [{ label: '拒绝备注', value: o.value.rejectRemark, full: true }] : []),
  ...(o.value.closedReason ? [{ label: '关闭原因', value: `${o.value.closedReason}（${o.value.closedBy}）` }] : []),
]);

// ===== 执行进度 =====
const routeDef = computed(() => (o.value.route ? ROUTE_LIBRARY[o.value.route] : null));
const stepList = computed(() => routeDef.value?.steps ?? DEFAULT_STEPS);
const stepCurrent = computed(() => {
  if (routeDef.value) return o.value.cur + 1;
  const m: Record<string, number> = { 待审核: 1, 待决策: 2, 执行中: 3, 已完成: 5 };
  return m[o.value.state] ?? 1;
});
const stepStatus = computed(() => (routeDef.value && o.value.nodeFailed ? 'error' : 'process'));
const progressHint = computed(() => {
  if (o.value.clean !== '清洗成功') return '清洗成功后才进入审核与决策流程。';
  if (routeDef.value) return routeDef.value.desc;
  if (o.value.state === '已拒绝') return '客服已拒绝申请，仅更新 MSC 状态，平台无需回传。';
  if (o.value.state === '已撤回' || o.value.state === '已关闭') return '售后单已结束，未进入执行路线。';
  return '客服审核后进入订单管理岗 Make Decision，由订单管理岗选择执行路线。';
});
const progressAlert = computed(() => `${progressHint.value}　当前节点：${executionText(o.value)}；售后处理状态：${o.value.state}${o.value.nodeFailed ? '；节点执行失败，保持执行中等待处理' : ''}`);

// ===== MSC 订单与关联单据 =====
const shipmentRows = computed(() => {
  const set = new Map<string, { id: string; status: string; time: string }>();
  o.value.forward?.lines.forEach((l) => l.packages.forEach((p) => set.set(p.dn, { id: p.dn, status: p.status, time: p.shippedAt !== '—' ? p.shippedAt : o.value.forward!.salesCreatedAt })));
  return [...set.values()];
});
const salesRows = computed(() => {
  const f = o.value.forward;
  if (!f) return [];
  const st = shipmentRows.value.some((d) => d.status === '已拒收') ? '已拒收' : summary.value.status === '全部发货' ? '已发货' : summary.value.status === '部分发货' ? '部分发货' : '待发货';
  return [{ no: f.salesNo, status: st, time: f.salesCreatedAt, lines: f.lines.length }];
});
interface AfterRow {
  no: string;
  state: string;
  type: string;
  sap: string;
  sapSo: string;
  sapDn: string;
  credit: string;
  parent?: boolean;
  child?: boolean;
}
const afterRows = computed<AfterRow[]>(() => {
  const x = o.value;
  const legs = x.route === 'ROUTE_RETURN_REFUND' && x.cur >= 1 ? x.items : [];
  const rows: AfterRow[] = [{ no: x.id, state: x.state, type: x.type, sap: '—', sapSo: '—', sapDn: '—', credit: '—', parent: true }];
  legs.forEach((it, i) => {
    const seq = `${x.id.slice(-5)}${i + 1}`;
    rows.push({
      no: `${x.id}-${i + 1}`,
      state: x.cur >= 3 ? '已完成' : '执行中',
      type: '退货退款',
      sap: x.cur >= 2 ? `SAP-${seq}` : '—',
      sapSo: x.cur >= 2 ? `SO-${seq}` : '—',
      sapDn: x.cur >= 2 ? `DN-${seq}` : '—',
      credit: x.cur >= 3 ? '已生成' : '—',
      child: true,
    });
  });
  return rows;
});
const afterCols = [
  { title: '售后单号', dataIndex: 'no', slotName: 'no' },
  { title: '售后状态', dataIndex: 'state', slotName: 'state', width: 120 },
  { title: '类型', dataIndex: 'type', width: 100 },
  { title: 'SAP 单号', dataIndex: 'sap', width: 150 },
  { title: 'SAP SO', dataIndex: 'sapSo', width: 150 },
  { title: 'SAP DN', dataIndex: 'sapDn', width: 150 },
  { title: '信贷凭证', dataIndex: 'credit', width: 100 },
];

// ===== 明细表 =====
const itemCols = [
  { title: '渠道售后行号', dataIndex: 'line', width: 120 },
  { title: '商品名称', dataIndex: 'name', width: 220 },
  { title: 'SKU', dataIndex: 'sku', width: 120 },
  { title: '购买数量', dataIndex: 'buy', width: 90 },
  { title: '售后数量', dataIndex: 'qty', width: 90 },
  { title: '商品单价', dataIndex: 'price', width: 100 },
  { title: '原商品行优惠前明细金额', dataIndex: 'before', width: 190 },
  { title: '原商品行分摊优惠后实付金额', dataIndex: 'paid', width: 210 },
  { title: '行退款金额', dataIndex: 'refund', width: 110 },
  { title: '已退数量', dataIndex: 'refunded', width: 90 },
];
const logCols = [
  { title: '操作时间', dataIndex: 'time', width: 180 },
  { title: '操作人', dataIndex: 'user', width: 110 },
  { title: '操作类型', dataIndex: 'type', width: 140 },
  { title: '操作内容', dataIndex: 'content' },
  { title: '结果', dataIndex: 'result', slotName: 'result', width: 90 },
];
const rawJson = computed(() => JSON.stringify(rawPayload(o.value), null, 2));

// ===== 动作 =====
function reclean() {
  const res = recleanOrder(o.value);
  if (res.msg) (res.ok ? Message.success : Message.warning)(res.msg);
}
const showReclean = computed(() => o.value.clean === '清洗失败' && !CLOSED_STATES.includes(o.value.state));
const showNext = computed(() => o.value.clean === '清洗成功' && o.value.state === '待决策');
</script>

<template>
  <div class="pg-detail">
    <!-- 页头：返回 + 标题 + 操作 -->
    <div class="pg-detail__header">
      <div class="pg-detail__header-left">
        <a-button type="text" aria-label="返回" @click="router.push('/aftersale')">
          <template #icon><IconLeft style="color: var(--color-fill-5)" /></template>
        </a-button>
        <h2 class="pg-detail__title">售后详情</h2>
      </div>
      <a-space :size="8">
        <a-button v-if="canClose(o, canCustomer() || canOrder())" @click="dialogs?.openClose(o)">关闭售后单</a-button>
        <template v-if="canAudit(o, canCustomer())">
          <a-button v-if="o.type === '退货退款'" @click="dialogs?.openAudit(o, '仅退款')">改为仅退款</a-button>
          <a-button @click="dialogs?.openAudit(o, '拒绝申请')">拒绝</a-button>
          <a-button type="primary" @click="dialogs?.openAudit(o, '同意申请')">同意</a-button>
        </template>
        <a-button v-if="canDecide(o, canOrder())" type="primary" @click="dialogs?.openDecision(o)">Make Decision</a-button>
        <a-button v-if="showReclean" type="primary" @click="reclean">重新清洗</a-button>
      </a-space>
    </div>

    <a-alert v-if="showNext" type="success" show-icon class="pg-detail__next" :title="o.changedToRefund ? '已改为仅退款，下一步填写退款金额' : '审核已通过，下一步由订单管理岗决策'">
      {{ o.changedToRefund ? '订单管理岗打开 Make Decision 后，选择「改为仅退款」，填写金额并确认。' : '打开 Make Decision，按当前售后类型和发货信息选择路线并确认。' }}
      <template v-if="!canOrder()">当前为客服岗权限预览；切换岗位后可查看决策弹窗。</template>
    </a-alert>

    <div class="pg-detail__body">
      <!-- Hero -->
      <div class="pg-detail__hero">
        <div>
          <div class="pg-detail__no">{{ o.id }}</div>
          <span class="pg-detail__muted">{{ returnLabel }}：{{ o.returnSn }}</span>
        </div>
        <div class="pg-detail__path">
          当前处理角色：<b>{{ roleOfCurrent(o) }}</b>　当前节点：<b>{{ executionText(o) }}</b>
        </div>
      </div>

      <!-- 状态：字段样式与下方「基础关联」一致，各占一块灰底 -->
      <div class="pg-detail__strip">
        <div class="pg-detail__strip-card">
          <div class="pg-detail__field-label">清洗状态</div>
          <div class="pg-detail__field-value">{{ o.clean }}</div>
        </div>
        <div class="pg-detail__strip-card">
          <div class="pg-detail__field-label">售后处理状态</div>
          <div class="pg-detail__field-value">{{ o.state }}</div>
        </div>
        <div class="pg-detail__strip-card">
          <div class="pg-detail__field-label">平台回传状态</div>
          <div class="pg-detail__field-value">
            <template v-if="!o.callbacks.length">无需回传</template>
            <div v-for="c in o.callbacks" :key="c.action">{{ c.action }}｜{{ c.status }}{{ c.status === '回传失败' ? '（系统定时回传中）' : '' }}</div>
          </div>
        </div>
      </div>

      <!-- 决策引导 -->
      <a-tabs v-model:active-key="activeTab">
        <a-tab-pane key="base" title="基本信息">
          <a-collapse v-model:active-key="groupKeys" class="pg-collapse-group" :bordered="false" expand-icon-position="left">
            <a-collapse-item key="rel" header="基础关联"><FieldGrid :items="baseData" /></a-collapse-item>

            <a-collapse-item key="buyer" header="买家申请与退款"><FieldGrid :items="buyerData" /></a-collapse-item>

            <a-collapse-item key="exec" header="执行动作进度">
              <a-alert class="pg-detail__alert">{{ progressAlert }}</a-alert>
              <a-steps :current="stepCurrent" :status="stepStatus" small class="pg-detail__steps">
                <a-step v-for="s in stepList" :key="s">{{ s }}</a-step>
              </a-steps>
            </a-collapse-item>

          </a-collapse>

          <!-- MSC 订单与关联单据：独立区域，不折叠 -->
          <section class="pg-detail__msc">
            <div class="pg-detail__msc-head">
              <div class="pg-detail__msc-title-row">
                <span class="pg-detail__msc-title">MSC 订单与关联单据</span>
                <a-button type="text" size="small" @click="shipVisible = true">查看发货明细</a-button>
              </div>
              <div class="pg-detail__msc-tip">
                该平台订单一对一关联的 MSC 销售订单、该订单的发货单及售后单；Make Decision 选择售后退货退款后，下游流程按其规则拆分并生成执行单据，售后模块仅展示流程返回的执行进度和关联单据，不定义或执行拆单；暂无数据以“—”显示。
              </div>
            </div>
      <div class="pg-detail__sub-title">MSC 销售订单</div>
      <a-table :columns="[{ title: '销售订单号', dataIndex: 'no' }, { title: '状态', dataIndex: 'status' }, { title: '创建时间', dataIndex: 'time' }, { title: '订单行数', dataIndex: 'lines' }]" :data="salesRows" :pagination="false" row-key="no" size="medium" :bordered="{ wrapper: true }">
        <template #empty>—</template>
      </a-table>
      <div class="pg-detail__sub-title">关联发货单</div>
      <a-table :columns="[{ title: '发货单号', dataIndex: 'id' }, { title: '状态', dataIndex: 'status', slotName: 'status' }, { title: '时间', dataIndex: 'time' }]" :data="shipmentRows" :pagination="false" row-key="id" size="medium" :bordered="{ wrapper: true }">
        <template #status="{ record }"><StatusBadge kind="dn" :value="record.status" /></template>
        <template #empty>—</template>
      </a-table>
      <div class="pg-detail__sub-title">关联售后单</div>
      <a-table :columns="afterCols" :data="afterRows" :pagination="false" row-key="no" size="medium" :bordered="{ wrapper: true }" :table-layout-fixed="false" :scroll="{ x: 900 }">
        <template #no="{ record }">
          <span class="pg-detail__nowrap" :class="{ 'pg-detail__child': record.child }">{{ record.child ? '↳ ' : '' }}{{ record.no }}</span>
          <a-tag v-if="record.parent" color="green" size="small" :bordered="false" style="margin-left: 6px">主单</a-tag>
        </template>
        <template #state="{ record }"><StatusBadge kind="state" :value="record.state" /></template>
      </a-table>
          </section>

          <a-collapse v-if="o.clean === '清洗失败' || o.recovered" v-model:active-key="groupKeys" class="pg-collapse-group" :bordered="false" expand-icon-position="left">
            <a-collapse-item v-if="o.clean === '清洗失败' || o.recovered" key="exc" header="异常信息">
              <FieldGrid
                :items="[
                  { label: '异常环节', value: stageOfException(o.exceptionType) },
                  { label: '异常类型', value: o.exceptionType || '已恢复' },
                  { label: '异常原因', value: o.failReason || '重新清洗成功，异常已恢复' },
                ]"
              />
            </a-collapse-item>
          </a-collapse>
        </a-tab-pane>

        <a-tab-pane key="shipping" title="正向发货信息">
          <div class="pg-detail__sec">
            正向发货信息
            <span class="pg-detail__muted pg-detail__sec-meta">平台订单号 {{ o.orderNo }} · {{ o.forward ? '销售订单号 ' + o.forward.salesNo : '正向订单待关联' }}</span>
          </div>
          <ShippingDetail :order="o" />
        </a-tab-pane>

        <a-tab-pane key="items" title="退货商品明细">
          <a-table :columns="itemCols" :data="o.items" row-key="line" :pagination="false" size="medium" :bordered="{ wrapper: true }" :scroll="{ x: 1200 }" />
        </a-tab-pane>

        <a-tab-pane key="records" title="操作日志">
          <a-table :columns="logCols" :data="o.logs" row-key="time" :pagination="false" size="medium" :bordered="{ wrapper: true }">
            <template #result="{ record }"><StatusBadge kind="result" :value="record.result" /></template>
          </a-table>
        </a-tab-pane>

        <a-tab-pane key="raw" title="原始报文">
          <pre class="pg-detail__json">{{ rawJson }}</pre>
        </a-tab-pane>
      </a-tabs>
    </div>

    <AftersaleDialogs ref="dialogs" />
    <ShippingModal v-model:visible="shipVisible" :order="o" />
  </div>
</template>

<style scoped>
.pg-detail {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}
/* 页头：单行 12px 16px + 底部通栏分割线 */
.pg-detail__header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
}
.pg-detail__header-left {
  display: flex;
  align-items: center;
  gap: 4px;
}
.pg-detail__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
}
.pg-detail__body {
  flex: 1;
  min-height: 0;
  padding: 16px 16px 24px;
  overflow: auto;
}
.pg-detail__hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  margin-bottom: 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.pg-detail__no {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-detail__path {
  color: var(--color-text-2);
}
.pg-detail__muted {
  color: var(--color-text-3);
  font-size: 12px;
}
.pg-detail__strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.pg-detail__strip-card {
  padding: 12px 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.pg-detail__field-label {
  margin-bottom: 4px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-detail__field-value {
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
  overflow-wrap: anywhere;
}
.pg-detail__next {
  flex-shrink: 0;
  border-radius: 0;
}
.pg-detail__sec {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 0 12px;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-detail__sec-meta {
  margin-left: auto;
  font-weight: 400;
}
.pg-detail__sub-title {
  margin: 16px 0 8px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-detail__msc {
  margin: 8px 0;
  padding: 12px 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.pg-detail__msc-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pg-detail__msc-title-row {
  display: flex;
  align-items: center;
  gap: 4px;
}
.pg-detail__msc-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--color-text-1);
}
.pg-detail__msc-tip {
  font-size: 12px;
  font-weight: 400;
  line-height: 20px;
  color: var(--color-text-3);
}
.pg-detail__alert {
  margin-bottom: 12px;
}
.pg-detail__steps {
  width: 800px;
  max-width: 100%;
  margin: 8px auto 16px;
}
.pg-detail__nowrap {
  white-space: nowrap;
}
.pg-detail__child {
  color: var(--color-text-2);
}
.pg-detail__json {
  margin: 0;
  padding: 16px;
  overflow: auto;
  background: var(--color-fill-2);
  border-radius: var(--border-radius-medium);
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text-1);
}
</style>
