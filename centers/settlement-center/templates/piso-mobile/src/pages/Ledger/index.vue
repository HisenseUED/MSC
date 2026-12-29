<script setup lang="ts">
/**
 * 转款清账记录（P2）· 列表（原型：转款清账记录表-APP）
 * 筛选栏（营销云 5351:6668）：左侧下拉 交易类型 / 账户类型 + 右侧「筛选」→ 综合筛选底部弹窗（融合稿 1537:128212）：
 *   所属销售组织 / 公司名称 / 交易类型 / 资金账户类型 / 转款运营商名称（字段按原型）。
 * 卡片：交易类型 + 状态 tag、金额（红色）；公司名称 + 编码；销售组织 / 物料组 / 资金账户；转款时「转至运营商 编码 名称」。
 */
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { MAmount, MCard, MEmpty, MField, MFieldGrid, MFilterBar, MFilterButton, MFilterSheet, MPage, MSection, MTag, type FilterSection } from '@/components/msc';
import { otherOperators, store } from '@/data/store';
import { LEDGER_STATUS, LEDGER_TX_TYPE, WALLET_LABEL, type WalletType } from '@/data/types';

const route = useRoute();
// 入口带 ?type=transfer / refund 时默认选中
const txType = ref<string>(typeof route.query.type === 'string' ? route.query.type : 'all');
const wallet = ref<string>('all');
const salesOrg = ref('');
const company = ref('');
const operatorKw = ref('');

const walletTypes = (Object.keys(WALLET_LABEL) as WalletType[]).filter((w) => w !== 'credit');
const txOptions = [
  { text: '全部交易类型', value: 'all' },
  { text: '退款', value: 'refund' },
  { text: '转款', value: 'transfer' },
];
const walletOptions = [{ text: '全部账户类型', value: 'all' }, ...walletTypes.map((w) => ({ text: `${WALLET_LABEL[w]}账户`, value: w }))];

const uniq = (arr: string[]) => [...new Set(arr)];
const sections = computed<FilterSection[]>(() => [
  { key: 'salesOrg', title: '所属销售组织', options: uniq(store.ledgers.map((r) => r.salesOrg)).map((v) => ({ text: v, value: v })), cols: 2 },
  { key: 'company', title: '公司名称', options: uniq(store.ledgers.map((r) => r.customerName)).map((v) => ({ text: v, value: v })), cols: 1 },
  { key: 'txType', title: '交易类型', options: txOptions.slice(1), cols: 3 },
  { key: 'wallet', title: '资金账户类型', options: walletOptions.slice(1), cols: 2 },
  { key: 'operator', title: '转款运营商名称', type: 'input', placeholder: '请输入运营商名称' },
]);
const showFilter = ref(false);
const filterValue = computed({
  get: () => ({
    salesOrg: salesOrg.value,
    company: company.value,
    txType: txType.value === 'all' ? '' : txType.value,
    wallet: wallet.value === 'all' ? '' : wallet.value,
    operator: operatorKw.value,
  }),
  set: (v: Record<string, string | string[]>) => {
    salesOrg.value = String(v.salesOrg ?? '');
    company.value = String(v.company ?? '');
    txType.value = String(v.txType || 'all');
    wallet.value = String(v.wallet || 'all');
    operatorKw.value = String(v.operator ?? '');
  },
});
const filterActive = computed(() => !!(salesOrg.value || company.value || operatorKw.value));

const opCode = (name?: string) => otherOperators.find((o) => o.text === name)?.value ?? '';
const list = computed(() =>
  store.ledgers.filter((r) => {
    if (txType.value !== 'all' && r.txType !== txType.value) return false;
    if (wallet.value !== 'all' && r.wallet !== wallet.value) return false;
    if (salesOrg.value && r.salesOrg !== salesOrg.value) return false;
    if (company.value && r.customerName !== company.value) return false;
    const k = operatorKw.value.trim();
    if (k && !(r.toOperator ?? '').includes(k)) return false;
    return true;
  }),
);
</script>

<template>
  <MPage title="转款清账记录">
    <template #sticky>
      <MFilterBar align="start">
        <van-dropdown-item v-model="txType" :options="txOptions" :title-class="txType !== 'all' ? 'is-selected' : ''" />
        <van-dropdown-item v-model="wallet" :options="walletOptions" :title-class="wallet !== 'all' ? 'is-selected' : ''" />
        <template #action>
          <MFilterButton :active="filterActive" @click="showFilter = true" />
        </template>
      </MFilterBar>
    </template>

    <MSection title="清账记录列表">
      <template #extra>查询结果 {{ list.length }} 条</template>
      <MEmpty v-if="!list.length" description="没有符合条件的记录" />

      <MCard v-for="r in list" :key="r.id">
        <template #header>
          <div class="lg-head">
            <div class="lg-tags">
              <MTag :color="LEDGER_TX_TYPE[r.txType].color">{{ LEDGER_TX_TYPE[r.txType].text }}</MTag>
              <MTag :color="LEDGER_STATUS[r.status].color">{{ LEDGER_STATUS[r.status].text }}</MTag>
            </div>
            <p class="lg-name">{{ r.customerName }} <span class="lg-code">{{ r.customerCode }}</span></p>
          </div>
          <MAmount :value="r.amount" size="md" tone="danger" />
        </template>
        <MFieldGrid :cols="3">
          <MField label="销售组织" :value="r.salesOrg" />
          <MField label="物料组" :value="r.scope" />
          <MField label="资金账户" :value="`${WALLET_LABEL[r.wallet]}账户`" />
        </MFieldGrid>
        <p v-if="r.toOperator" class="lg-to">转至运营商 {{ opCode(r.toOperator) }} {{ r.toOperator }}</p>
      </MCard>
    </MSection>

    <MFilterSheet v-model:show="showFilter" v-model="filterValue" :sections="sections" />
  </MPage>
</template>

<style scoped>
.lg-head {
  min-width: 0;
}

.lg-tags {
  display: flex;
  gap: 4px;
  margin-bottom: 4px;
}

.lg-name {
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
}

.lg-code {
  font-size: var(--m-font-12);
  font-weight: var(--m-weight-regular);
  color: var(--m-text-3);
}

.lg-to,
.lg-time {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
