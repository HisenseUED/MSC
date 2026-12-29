<script setup lang="ts">
/**
 * 零售订单详情：页头 + 状态条 + 分组折叠（基础/销售/收货/订单明细/附件/金额统计）
 * 样例切换通过 query ?no= 实现，路径保持 /retail-detail，侧栏菜单选中不丢失。
 */
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IconLeft } from '@arco-iconbox/vue-pangea-mobile';
import { retailOrders, DEFAULT_RETAIL_NO, RETAIL_STATUS_COLOR, lineAmounts, summaryOf, money } from '@/data/retail';
import FieldGrid from '@/components/FieldGrid.vue';
const route = useRoute();
const router = useRouter();
const no = computed(() => String(route.query.no || DEFAULT_RETAIL_NO));
const o = computed(() => retailOrders.find((r) => r.no === no.value));
const groupKeys = ref(['basic', 'sales', 'buyer', 'detail', 'attach', 'amount']);
const detailTab = ref('products');
function switchOrder(v: unknown) {
  router.replace({ path: '/retail-detail', query: { no: String(v) } });
}
const statusBadge = computed(() => (o.value ? RETAIL_STATUS_COLOR[o.value.retailStatus] ?? 'normal' : 'normal'));
const basicData = computed(() => {
  const x = o.value!;
  return [
    { label: '订单大类', value: '零售订单' },
    { label: '平台订单号', value: x.no },
    { label: '订单来源', value: x.orderSource },
    { label: '订单组', value: '零售订单组-新加坡' },
    { label: '要求到货时间', value: x.to },
    { label: '预计发货时间', value: '--' },
    { label: '订单备注', value: '--' },
    { label: '买方备注', value: '--' },
    { label: '卖方备注', value: '--' },
    { label: '订单状态', value: x.retailStatus },
    { label: '处理状态', value: '未处理' },
    { label: '是否作废', value: '否' },
    { label: '作废原因', value: '--' },
  ];
});
const salesData = computed(() => {
  const x = o.value!;
  return [
    { label: '币种', value: x.currency },
    { label: '销售组织', value: 'SG-1006-新加坡零售销售组织' },
    { label: '所属大区', value: '亚太大区（SG-1002）' },
    { label: '销售办事处', value: 'SG006-新加坡零售办事处' },
    { label: '销售组', value: 'SG00601-零售电商组' },
    { label: '客户组2', value: '--' },
    { label: '是否寄售', value: '否' },
    { label: '渠道', value: '零售平台' },
    { label: '渠道细分', value: '新加坡零售店铺' },
    { label: '销售店铺', value: 'Hisense Singapore 零售店' },
    { label: '客户ID', value: x.soldTo },
    { label: '运费', value: money(x.shippingFee ?? 0) },
  ];
});
const buyerData = computed(() => {
  const x = o.value!;
  const party = 'SG-10001（SG-10001）- Hisense Singapore Pte. Ltd.';
  return [
    { label: '送达方', value: `${x.soldTo}（${x.soldTo}）- Hisense Singapore 零售店` },
    { label: '售达方', value: party },
    { label: '开票方', value: party },
    { label: '付款方', value: party },
    { label: '国家／地区', value: '新加坡' },
    { label: '收货人', value: x.buyer.name },
    { label: '联系电话', value: x.buyer.phone },
    { label: '联系电话2', value: '--' },
    { label: '联系邮箱', value: '--' },
    { label: '省', value: x.buyer.state },
    { label: '市', value: x.buyer.city },
    { label: '邮编', value: x.buyer.zip },
    { label: '配送方式', value: '--' },
    { label: '详细地址', value: x.buyer.addr },
  ];
});
const productCols = [
  { title: '销售型号', dataIndex: 'model', width: 140 },
  { title: '颜色', dataIndex: 'color', width: 80 },
  { title: '商品名称', dataIndex: 'name', width: 200 },
  { title: '组合编码', dataIndex: 'bundleCode', width: 110 },
  { title: '质量等级', dataIndex: 'quality', width: 90 },
  { title: '订单数量', dataIndex: 'qty', width: 90 },
  { title: '商品价格', dataIndex: 'price', width: 110 },
  { title: '平台补贴金额', dataIndex: 'platform', width: 120 },
  { title: '海信优惠金额', dataIndex: 'seller', width: 120 },
  { title: '行实付金额', dataIndex: 'paid', width: 110 },
  { title: 'SAP计算后金额', dataIndex: 'sap', width: 190 },
  { title: '服务方式', dataIndex: 'service', width: 100 },
  { title: '安装方式', dataIndex: 'install', width: 100 },
  { title: '商品类型', dataIndex: 'type', width: 100 },
  { title: '计件单位', dataIndex: 'unit', width: 90 },
  { title: '是否国补', dataIndex: 'subsidy', width: 90 },
  { title: '国补金额', dataIndex: 'gov', width: 100 },
  { title: '订单行状态', dataIndex: 'status', width: 110, fixed: 'right' as const },
];
const productRows = computed(() =>
  o.value!.lines.map((l) => {
    const a = lineAmounts(l);
    return {
      key: l.entryId,
      model: l.model,
      color: '--',
      name: l.name,
      bundleCode: l.bundleCode,
      quality: 'H',
      qty: l.qty,
      price: l.salesUnitPrice,
      platform: money(a.platformTotal),
      seller: money(a.sellerTotal),
      paid: money(a.booking),
      sap: l.sapCalculation || '--',
      service: l.serviceMethod,
      install: l.installMethod,
      type: l.productType,
      unit: l.pieceUnit,
      subsidy: l.subsidyEligible,
      gov: money(a.government),
      status: l.mscStatus || o.value!.retailStatus,
    };
  }),
);
const logCols = [
  { title: '操作时间', dataIndex: 't', width: 180 },
  { title: '操作人', dataIndex: 'user', width: 150 },
  { title: '操作类型', dataIndex: 'type', width: 150 },
  { title: '操作内容', dataIndex: 'x' },
];
const logRows = computed(() => o.value!.timeline.map((t) => ({ ...t, user: '系统', type: '订单状态变更' })));
const attachCols = [
  { title: '文件名', dataIndex: 'name' },
  { title: '文件大小', dataIndex: 'size', width: 160 },
  { title: '状态', dataIndex: 'status', width: 160 },
];
const sm = computed(() => summaryOf(o.value!));
const sellerRows = computed(() => [
  ['卖家商品折扣', sm.value.sellerDiscount],
  ['卖家优惠券', sm.value.sellerVoucher],
  ['卖家Bonus', sm.value.sellerBonus],
]);
const platformRows = computed(() => [
  ['平台商品折扣', sm.value.platformDiscount],
  ['平台优惠券', sm.value.platformVoucher],
  ['平台金币补贴', sm.value.platformCoins],
  ['平台Bonus', sm.value.platformBonus],
]);
</script>
<template>
  <div class="pg-retail">
    <div class="pg-retail__header">
      <div class="pg-retail__header-left">
        <a-button type="text" aria-label="返回" @click="router.back()">
          <template #icon><IconLeft style="color: var(--color-fill-5)" /></template>
        </a-button>
        <h2 class="pg-retail__title">零售订单详情</h2>
      </div>
      <a-select :model-value="no" class="pg-retail__switch" :style="{ width: '200px', flexShrink: 0 }" @change="switchOrder">
        <template #prefix>样例</template>
        <a-option v-for="r in retailOrders" :key="r.no" :value="r.no">{{ r.no }}</a-option>
      </a-select>
    </div>
    <div v-if="o" class="pg-retail__body">
      <div class="pg-retail__hero">
        <div>
          <div class="pg-retail__no">{{ o.no }}</div>
          <span class="pg-retail__muted">{{ o.channelLabel }} · 下单时间 {{ o.created }}</span>
        </div>
        <a-badge :status="statusBadge" :text="o.retailStatus" />
      </div>
      <a-collapse v-model:active-key="groupKeys" class="pg-collapse-group" :bordered="false" expand-icon-position="left">
        <a-collapse-item key="basic" header="基础信息"><FieldGrid :items="basicData" /></a-collapse-item>
        <a-collapse-item key="sales" header="销售信息"><FieldGrid :items="salesData" /></a-collapse-item>
        <a-collapse-item key="buyer" header="收货信息"><FieldGrid :items="buyerData" /></a-collapse-item>
        <a-collapse-item key="detail" header="订单明细信息">
          <a-tabs v-model:active-key="detailTab" size="small">
            <a-tab-pane key="products" title="产品信息">
              <a-table :columns="productCols" :data="productRows" row-key="key" :pagination="false" size="medium" :bordered="{ wrapper: true }" :scroll="{ x: 1900 }" />
            </a-tab-pane>
            <a-tab-pane key="logs" title="操作日志">
              <a-table :columns="logCols" :data="logRows" row-key="t" :pagination="false" size="medium" :bordered="{ wrapper: true }" />
            </a-tab-pane>
          </a-tabs>
        </a-collapse-item>
        <a-collapse-item key="attach" header="相关附件">
          <a-table :columns="attachCols" :data="[]" :pagination="false" size="medium" :bordered="{ wrapper: true }">
            <template #empty>暂无数据</template>
          </a-table>
        </a-collapse-item>
        <a-collapse-item key="amount">
          <template #header>
            金额统计
            <a-tag size="small" :bordered="false" class="pg-retail__basis">{{ o.amountTaxBasis }}</a-tag>
          </template>
          <div class="pg-retail__kpis">
            <div class="pg-retail__kpi">
              <div class="pg-retail__label">订单总额</div>
              <div class="pg-retail__kpi-value">{{ money(sm.orderTotal) }}</div>
            </div>
            <div class="pg-retail__kpi">
              <div class="pg-retail__label">平台优惠金额</div>
              <div class="pg-retail__kpi-value">{{ money(sm.discountTotal) }}</div>
            </div>
          </div>
          <div class="pg-retail__sub-title">商品优惠明细</div>
          <div class="pg-retail__groups">
            <section class="pg-retail__group">
              <div class="pg-retail__group-title"><b>海信商品优惠</b><span>海信承担</span></div>
              <div v-for="r in sellerRows" :key="r[0] as string" class="pg-retail__row"><span>{{ r[0] }}</span><span>{{ money(r[1] as number) }}</span></div>
              <div class="pg-retail__row pg-retail__row--sum"><span>海信优惠合计</span><span>{{ money(sm.sellerTotal) }}</span></div>
            </section>
            <section class="pg-retail__group">
              <div class="pg-retail__group-title"><b>平台商品补贴</b><span>平台承担</span></div>
              <div v-for="r in platformRows" :key="r[0] as string" class="pg-retail__row"><span>{{ r[0] }}</span><span>{{ money(r[1] as number) }}</span></div>
              <div class="pg-retail__row pg-retail__row--sum"><span>平台补贴合计</span><span>{{ money(sm.platformTotal) }}</span></div>
            </section>
            <section class="pg-retail__group">
              <div class="pg-retail__group-title"><b>政府补贴</b><span>政府承担</span></div>
              <div class="pg-retail__row"><span>国补金额</span><span>{{ money(sm.government) }}</span></div>
              <div class="pg-retail__row pg-retail__row--sum"><span>国补合计</span><span>{{ money(sm.government) }}</span></div>
            </section>
          </div>
          <div class="pg-retail__sub-title">运费信息 · 单独统计</div>
          <div class="pg-retail__group pg-retail__group--ship">
            <div class="pg-retail__row"><span>运费</span><span>{{ money(sm.shipping) }}</span></div>
            <div class="pg-retail__row"><span>卖家运费优惠</span><span>{{ money(sm.sellerShipping) }}</span></div>
            <div class="pg-retail__row"><span>平台运费补贴</span><span>{{ money(sm.platformShipping) }}</span></div>
          </div>
        </a-collapse-item>
      </a-collapse>
    </div>
    <div v-else class="pg-retail__body">
      <a-empty description="未找到订单详情">
        <template #default>
          <div class="pg-retail__muted">订单号「{{ no }}」暂无详情，请从上方样例中选择。</div>
        </template>
      </a-empty>
    </div>
  </div>
</template>
<style scoped>
.pg-retail {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}
.pg-retail__header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
}
.pg-retail__header-left {
  display: flex;
  align-items: center;
  gap: 4px;
}
.pg-retail__title {
  margin: 0;
  white-space: nowrap;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
}
.pg-retail__switch {
  width: 200px;
  margin-left: auto;
}
.pg-retail__body {
  flex: 1;
  min-height: 0;
  padding: 16px 16px 24px;
  overflow: auto;
}
.pg-retail__hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  margin-bottom: 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.pg-retail__no {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-retail__muted {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-retail__basis {
  margin-left: 8px;
}
.pg-retail__kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
}
.pg-retail__kpi {
  padding: 12px 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-large);
}
.pg-retail__label {
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-retail__kpi-value {
  font-size: 24px;
  font-weight: 600;
  line-height: 32px;
  color: var(--color-text-1);
}
.pg-retail__sub-title {
  margin: 16px 0 8px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-retail__groups {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 12px;
}
.pg-retail__group {
  display: flex;
  flex-direction: column;
  padding: 12px 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-large);
}
.pg-retail__group--ship {
  max-width: 420px;
}
.pg-retail__group-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  color: var(--color-text-1);
}
.pg-retail__group-title span {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-retail__row {
  display: flex;
  justify-content: space-between;
  line-height: 28px;
  color: var(--color-text-2);
}
.pg-retail__row--sum {
  margin-top: auto;
  padding-top: 4px;
  border-top: 1px solid var(--color-border-2);
  font-weight: 600;
  color: var(--color-text-1);
}
</style>
