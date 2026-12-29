<script setup lang="ts">
/**
 * 钱包明细金额（原型：分销商资金-APP 屏 2「铺借应收 · 明细金额」）
 * 头部信息卡：分销商名 + 状态 tag / 营销中心｜右侧「xx金额」+ 金额
 * → MSection「铺借品类额度明细 / 物料组明细」
 * → 品类卡片：名称 + 右上「查看明细 ›」；MFieldGrid 额度 / 已用（红）/ 可用（绿）；底部到期日（临期 / 逾期：alert 图标 + 红字）
 * 组件、字号、间距全部沿用规范组件（MCard / MSection / MFieldGrid / MField / MAmount / MTag）。
 */
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MAmount, MCard, MEmpty, MField, MFieldGrid, MPage, MSection, MTag } from '@/components/msc';
import { TODAY, daysBetween, store } from '@/data/store';
import type { WalletType } from '@/data/types';
import arrowIcon from '@/assets/icons/arrow-right-12.svg';

const route = useRoute();
const router = useRouter();
const account = computed(() => store.accounts.find((a) => a.id === route.params.accountId));
const type = computed(() => route.params.type as WalletType);
const wallet = computed(() => account.value?.wallets.find((w) => w.type === type.value));
const isCredit = computed(() => type.value === 'credit');

/** 原型钱包口径 */
const LABEL: Record<WalletType, string> = { prepay: '预收款', rebate: '返利欠付', card: '充值卡', cash: '现金', credit: '铺借应收' };
const KEY: Partial<Record<WalletType, 'prepay' | 'rebate' | 'card' | 'credit'>> = { prepay: 'prepay', rebate: 'rebate', card: 'card', credit: 'credit' };
const label = computed(() => LABEL[type.value]);

/** 从资金总览进入时带 ?d=分销商 id */
const distributor = computed(() => store.fundDistributors.find((d) => d.id === route.query.d) ?? store.fundDistributors.find((d) => d.accountId === route.params.accountId));
const headerAmount = computed(() => {
  const k = KEY[type.value];
  if (distributor.value && k) return distributor.value[k];
  return wallet.value?.buckets.reduce((s, b) => s + b.balance, 0) ?? 0;
});

const dueInfo = (due?: string) => {
  if (!due) return { text: '', danger: false };
  const left = daysBetween(TODAY, due);
  if (left < 0) return { text: `到期日 ${due} · 已逾期${-left}天`, danger: true };
  if (left <= 5) return { text: `到期日 ${due} · 还剩${left}天`, danger: true };
  return { text: `到期日 ${due}`, danger: false };
};
const openTx = () => router.push(`/fund/transactions/${route.params.accountId}?wallet=${type.value}`);
</script>

<template>
  <MPage :title="`${label} · 明细金额`">
    <template v-if="account && wallet">
      <MCard>
        <template #header>
          <div class="wd-who">
            <p class="wd-who__name">
              {{ distributor?.name ?? account.operatorName }}
              <MTag v-if="distributor" :color="distributor.status === 'opened' ? 'success' : 'danger'">
                {{ distributor.status === 'opened' ? '已开通' : '已逾期' }}
              </MTag>
            </p>
            <p class="wd-who__sub">{{ distributor?.operatorName ?? account.salesOrgs.join(' / ') }}</p>
          </div>
          <div class="wd-who__right">
            <p class="wd-who__k">{{ label }}金额</p>
            <MAmount :value="headerAmount" size="lg" />
          </div>
        </template>
      </MCard>

      <MSection :title="isCredit ? '铺借品类额度明细' : '物料组明细'">
        <MCard v-for="b in wallet.buckets" :key="b.id">
          <template #header>
            <span class="wd-cat">{{ b.scope }}</span>
            <!-- 与资金总览钱包卡「查看明细」同款：12 Medium text-3 + 12 箭头 -->
            <button type="button" class="wd-more" @click="openTx">查看明细<img :src="arrowIcon" alt="" width="12" height="12" /></button>
          </template>
          <MFieldGrid v-if="isCredit">
            <MField label="额度"><MAmount :value="b.creditLimit ?? 0" size="sm" /></MField>
            <MField label="已用"><MAmount :value="-((b.creditLimit ?? 0) - b.balance)" size="sm" /></MField>
            <MField label="可用"><MAmount :value="b.balance" size="sm" tone="danger" /></MField>
          </MFieldGrid>
          <MFieldGrid v-else>
            <MField label="余额"><MAmount :value="b.balance" size="sm" /></MField>
            <MField label="预占金额"><MAmount :value="b.reserved" size="sm" /></MField>
          </MFieldGrid>
          <p v-if="isCredit && b.dueDate" class="wd-due" :class="{ 'is-danger': dueInfo(b.dueDate).danger }">
            <van-icon v-if="dueInfo(b.dueDate).danger" name="warning" size="12" />{{ dueInfo(b.dueDate).text }}
          </p>
        </MCard>
      </MSection>
    </template>
    <MEmpty v-else description="未找到该钱包" />
  </MPage>
</template>

<style scoped>
.wd-who {
  min-width: 0;
}
.wd-who__name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.wd-who__sub {
  margin-top: 4px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.wd-who__right {
  flex: none;
  text-align: right;
}
.wd-who__k {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.wd-cat {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.wd-more {
  display: flex;
  flex: none;
  align-items: center;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-3);
  white-space: nowrap;
}
.wd-due {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.wd-due.is-danger {
  color: var(--m-danger);
}
</style>
