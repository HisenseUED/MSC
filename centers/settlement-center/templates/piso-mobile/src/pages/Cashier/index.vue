<script setup lang="ts">
/**
 * 收银台 · 严格按 Figma 聚合支付（2537:10951）结构：
 * 汇总卡（在线支付 + 金额 + 剩余时间）→ 订单卡（公司 + 单号）→ 支付明细 → 在线支付方式 → 底部「立即支付」
 * 铺借还款只能现金支付，所以不出现返利 / 预付款等钱包抵扣行。
 */
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { confirm, toast } from '@/utils/feedback';
import { MAmount, MEmpty, MFooterBar, MPage, MPayMethods, MSection, MSummaryCard, type PayChannel } from '@/components/msc';
import companyIcon from '@/assets/icons/company.svg';
import { store } from '@/data/store';
import { repayOrders, settleRepayOrder } from '@/data/services';

const route = useRoute();
const router = useRouter();
const order = computed(() => repayOrders.find((o) => o.id === route.params.orderId));
const account = computed(() => store.accounts.find((a) => a.id === order.value?.accountId));
const creditName = (id: string) => store.credits.find((c) => c.id === id)?.productLines.join(' + ') ?? '';

const channel = ref<PayChannel>('wechat');

// 支付剩余时间：15 分钟
const left = ref(15 * 60);
const timer = window.setInterval(() => {
  left.value = Math.max(0, left.value - 1);
  if (left.value === 0) {
    window.clearInterval(timer);
    toast.warning('支付已超时，请重新发起还款');
  }
}, 1000);
onBeforeUnmount(() => window.clearInterval(timer));
const leftText = computed(() => {
  const m = String(Math.floor(left.value / 60)).padStart(2, '0');
  const s = String(left.value % 60).padStart(2, '0');
  return `00:${m}:${s}`;
});

const pay = () => {
  if (!order.value || left.value === 0) return;
  if (channel.value === 'qrcode') {
    router.push(`/cashier/${order.value.id}/qrcode`);
    return;
  }
  const id = order.value.id;
  toast.loading('正在拉起支付');
  window.setTimeout(() => {
    toast.close();
    settleRepayOrder(id);
    router.replace(`/repay-result/${id}`);
  }, 1200);
};

/** PRD：关闭收银台后订单关闭，只能重新发起 */
const onLeave = async () => {
  const ok = await confirm({ title: '确认离开收银台？', message: '离开后本次还款单将关闭，需要重新发起还款。', confirmText: '离开', cancelText: '继续支付' });
  if (ok) router.back();
};
</script>

<template>
  <div class="cashier">
    <MPage title="结算中心" :show-back="false">
      <template #right>
        <van-button size="mini" plain type="primary" @click="onLeave">关闭</van-button>
      </template>

      <template v-if="order && account">
        <div class="cashier__top">
          <MSummaryCard label="在线支付" :value="order.total">
            支付剩余时间 <span class="cashier__time m-num">{{ leftText }}</span>
          </MSummaryCard>

          <div class="cashier__order">
            <p class="cashier__company">
              <img :src="companyIcon" alt="" width="16" height="16" />{{ account.operatorName }}
            </p>
            <p class="cashier__no">还款单号：{{ order.id }} · 铺借还款-充值</p>
          </div>
        </div>

        <MSection title="还款明细">
          <div class="cashier__detail">
            <div v-for="i in order.items" :key="i.creditId" class="cashier__row">
              <span>{{ creditName(i.creditId) }}</span>
              <MAmount :value="i.amount" size="md" />
            </div>
            <van-divider class="cashier__divider" />
            <div class="cashier__total">
              <span>支付金额</span>
              <MAmount :value="order.total" size="lg" />
            </div>
          </div>
        </MSection>

        <MSection title="选择在线支付方式">
          <MPayMethods v-model="channel" />
        </MSection>
      </template>
      <MEmpty v-else description="还款单不存在或已关闭" />

      <template v-if="order" #footer>
        <MFooterBar variant="plain">
          <van-button type="primary" block :disabled="left === 0 || order.status === 'paid'" @click="pay">立即支付</van-button>
        </MFooterBar>
      </template>
    </MPage>
  </div>
</template>

<style scoped>
.cashier {
  height: 100%;
}

.cashier__top {
  display: flex;
  flex-direction: column;
  gap: var(--m-block-gap);
}

.cashier__time {
  color: var(--m-danger);
}

.cashier__order {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}

.cashier__company {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
}

.cashier__no {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
  word-break: break-all;
}

.cashier__detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 12px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}

.cashier__row,
.cashier__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
}

.cashier__total {
  justify-content: flex-end;
  gap: 4px;
}

.cashier__divider {
  margin: -4px 0;
}
</style>
