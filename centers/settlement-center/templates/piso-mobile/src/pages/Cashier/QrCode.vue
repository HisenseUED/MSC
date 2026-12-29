<script setup lang="ts">
/**
 * 二维码支付 · Figma 聚合支付_二维码支付（2550:43753）
 * Demo 用伪二维码；点击「我已完成支付」模拟回调。
 */
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MAmount, MPage } from '@/components/msc';
import wechat from '@/assets/icons/pay-wechat.svg';
import alipay from '@/assets/icons/pay-alipay.svg';
import { repayOrders, settleRepayOrder } from '@/data/services';

const route = useRoute();
const router = useRouter();
const order = computed(() => repayOrders.find((o) => o.id === route.params.orderId));

// 21×21 伪二维码点阵（固定种子，保证每次一致）
const cells = computed(() => {
  const out: boolean[] = [];
  let seed = 7;
  for (let i = 0; i < 21 * 21; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const x = i % 21;
    const y = Math.floor(i / 21);
    const finder = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) {
      const lx = x % 7 === 0 || x % 7 === 6 || y % 7 === 0 || y % 7 === 6;
      const inner = (x % 7 >= 2 && x % 7 <= 4) && (y % 7 >= 2 && y % 7 <= 4);
      out.push(lx || inner);
    } else {
      out.push(seed / 233280 > 0.55);
    }
  }
  return out;
});

const done = () => {
  if (!order.value) return;
  settleRepayOrder(order.value.id);
  router.replace(`/repay-result/${order.value.id}`);
};
</script>

<template>
  <MPage title="结算中心">
    <p class="qr__title">扫一扫，向我付款</p>
    <div class="qr__card">
      <p class="qr__amount">支付金额 <MAmount v-if="order" :value="order.total" size="lg" tone="danger" /></p>
      <div class="qr__code" role="img" aria-label="付款二维码">
        <span v-for="(on, i) in cells" :key="i" :class="{ on }" />
      </div>
      <p class="qr__refresh">二维码 59 秒后自动刷新</p>
      <div class="qr__cut" />
      <p class="qr__tip">建议以下支付渠道扫码</p>
      <div class="qr__icons">
        <img :src="wechat" alt="微信" width="24" height="24" />
        <img :src="alipay" alt="支付宝" width="22" height="22" />
      </div>
    </div>
    <van-button type="primary" plain block @click="done">我已完成支付（模拟回调）</van-button>
  </MPage>
</template>

<style scoped>
.qr__title {
  padding-top: 16px;
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  text-align: center;
}

.qr__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin: 0 12px;
  padding: 20px 16px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}

.qr__amount {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: var(--m-font-14);
}

.qr__code {
  display: grid;
  grid-template-columns: repeat(21, 1fr);
  width: 210px;
  height: 210px;
}

.qr__code span.on {
  background: var(--m-text-1);
}

.qr__refresh,
.qr__tip {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.qr__cut {
  width: 100%;
  border-top: 2px dashed var(--m-border);
}

.qr__icons {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
