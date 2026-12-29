<script setup lang="ts">
/**
 * 分销商资金 · 总览（原型：分销商资金-APP 屏 1）
 * 快捷入口（上账 / 资金退款 / 资金转移 / 操作记录，业务稿 5369:9440 金刚区）→ 汇总横幅
 * → 钱包宫格（预收款 / 返利欠付 / 充值卡 / 铺借应收）→ 分销商资金明细（搜索分销商 + 卡片）。
 */
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from '@/utils/feedback';
import { MAmount, MCard, MEmpty, MField, MFieldGrid, MPage, MQuickEntry, MSearch, MSection, MTag, type QuickEntryItem } from '@/components/msc';
import iconPosting from '@/assets/icons/entry-posting.svg';
import iconRefund from '@/assets/icons/entry-refund.svg';
import iconTransfer from '@/assets/icons/entry-transfer.svg';
import iconLogs from '@/assets/icons/entry-logs.svg';
import arrowIcon from '@/assets/icons/arrow-right-12.svg';
import { store } from '@/data/store';
import type { FundDistributor, WalletType } from '@/data/types';

const router = useRouter();
const money = (n: number) =>
  `¥${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type Key = 'prepay' | 'rebate' | 'card' | 'credit';
/** 原型钱包口径：预收款=预付款、返利欠付=返利、充值卡、铺借应收=铺借 */
const WALLETS: { key: Key; label: string; type: WalletType }[] = [
  { key: 'prepay', label: '预收款', type: 'prepay' },
  { key: 'rebate', label: '返利欠付', type: 'rebate' },
  { key: 'card', label: '充值卡', type: 'card' },
  { key: 'credit', label: '铺借应收', type: 'credit' },
];

const all = computed(() => store.fundDistributors);
const keyword = ref('');
/** 搜索分销商：按名称包含过滤（汇总与宫格仍按全部分销商） */
const list = computed(() => {
  const k = keyword.value.trim();
  return k ? all.value.filter((d) => d.name.includes(k)) : all.value;
});
const sumOf = (k: Key) => all.value.reduce((s, d) => s + d[k], 0);
const total = computed(() => WALLETS.reduce((s, w) => s + sumOf(w.key), 0));
const rowTotal = (d: FundDistributor) => WALLETS.reduce((s, w) => s + d[w.key], 0);

/** 宫格：查看该钱包的明细金额（demo 下钻到第一个分销商的钱包账户） */
const openWalletTotal = (w: (typeof WALLETS)[number]) => {
  const first = all.value[0];
  if (first) openWallet(first, w.type);
};
function openWallet(d: FundDistributor, type: WalletType) {
  router.push({ path: `/fund/wallet/${d.accountId}/${type}`, query: { d: d.id } });
}
const openTx = (d: FundDistributor) => router.push(`/fund/transactions/${d.accountId}`);

// 快捷入口（原「操作」面板的四项）
const ENTRIES: (QuickEntryItem & { to: string })[] = [
  { key: 'posting', name: '分销商上账', icon: iconPosting, to: '/posting' },
  { key: 'refund', name: '资金退款', icon: iconRefund, to: '/refund' },
  { key: 'transfer', name: '资金转移', icon: iconTransfer, to: '/transfer' },
  { key: 'logs', name: '操作记录', icon: iconLogs, to: '' },
];
const onEntry = (it: QuickEntryItem) => {
  const to = ENTRIES.find((e) => e.key === it.key)?.to;
  if (to) router.push(to);
  else toast('操作记录：P2 阶段提供');
};
</script>

<template>
  <MPage title="分销商资金">
    <MQuickEntry :items="ENTRIES" @select="onEntry" />

    <div class="fd-banner">
      <p class="fd-banner__label">分销商往来余额总金额</p>
      <p class="fd-banner__amt">{{ money(total) }}</p>
      <p class="fd-banner__note">数据截至 11-05 10:00 · 口径来自结算中心钱包服务</p>
    </div>

    <div class="fd-grid">
      <MCard v-for="w in WALLETS" :key="w.key" class="fd-wallet" clickable @click="openWalletTotal(w)">
        <template #header>
          <span class="fd-wallet__label">{{ w.label }}</span>
          <!-- 右上角查看入口 · 融合稿 20401:70609「查看维度数据」：12 Medium text-3 + 12 箭头 -->
          <button type="button" class="fd-more" @click.stop="openWalletTotal(w)">
            查看明细<img :src="arrowIcon" alt="" width="12" height="12" />
          </button>
        </template>
        <MAmount :value="sumOf(w.key)" size="xl" />
      </MCard>
    </div>

    <MSection title="分销商资金明细">
      <template #extra>共 {{ list.length }} 条</template>
      <MSearch v-model="keyword" class="fd-search" placeholder="搜索分销商名称" />
      <MEmpty v-if="!list.length" description="没有匹配的分销商" />
      <MCard v-for="d in list" :key="d.id">
        <template #header>
          <div class="fd-card__head">
            <p class="fd-card__name">{{ d.name }}</p>
            <p class="fd-card__sub">{{ d.operatorName }}</p>
          </div>
          <MTag :color="d.status === 'opened' ? 'success' : 'danger'">{{ d.status === 'opened' ? '已开通' : '已逾期' }}</MTag>
        </template>
        <MFieldGrid>
          <MField v-for="w in WALLETS" :key="w.key" :label="w.label">
            <!-- 铺借应收：箭头跟在文字右侧，点击文字进入明细；金额右侧不加箭头 -->
            <template v-if="w.key === 'credit'" #label>
              <button type="button" class="fd-link" @click="openWallet(d, w.type)">
                {{ w.label }}<img :src="arrowIcon" alt="" width="12" height="12" />
              </button>
            </template>
            <MAmount :value="d[w.key]" size="sm" />
          </MField>
        </MFieldGrid>
        <template #actions>
          <span class="fd-card__total">合计 <MAmount :value="rowTotal(d)" size="lg" tone="danger" /></span>
          <van-button plain type="primary" size="small" @click="openTx(d)">明细</van-button>
        </template>
      </MCard>
    </MSection>

  </MPage>
</template>

<style scoped>
/* 汇总横幅 */
.fd-banner {
  padding: 14px 16px 12px;
  border-radius: 12px;
  background: linear-gradient(120deg, var(--m-primary), #0bc5b0);
  color: #fff;
}
.fd-banner__label {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  opacity: 0.92;
}
.fd-banner__amt {
  margin-top: 4px;
  font-size: 26px;
  line-height: 36px;
  font-weight: 700;
  letter-spacing: 0.5px;
  font-variant-numeric: tabular-nums;
}
.fd-banner__note {
  margin-top: 6px;
  font-size: 11px;
  line-height: 16px;
  opacity: 0.85;
}

/* 钱包宫格：白色卡片（MCard），2 列 */
.fd-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: -8px;
}
.fd-wallet {
  min-width: 0;
}
/* 宫格金额 24 号（MAmount xl 默认 32，此处缩小） */
.fd-wallet :deep(.m-amount__int) {
  font-size: 24px;
  line-height: 32px;
}
.fd-wallet :deep(.m-amount__sym),
.fd-wallet :deep(.m-amount__dec) {
  font-size: 16px;
  line-height: 32px;
}
.fd-wallet__label {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-2);
  white-space: nowrap;
}
.fd-more {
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

/* 分销商资金明细卡片 */
.fd-card__head {
  min-width: 0;
}
.fd-card__name {
  overflow: hidden;
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.fd-card__sub {
  margin-top: 4px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.fd-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
}
.fd-card__total {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-right: auto;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

/* 搜索：页面灰底上用白色胶囊 */
.fd-search :deep(.m-search__field) {
  height: 36px;
  background: var(--m-bg-card);
}
</style>
