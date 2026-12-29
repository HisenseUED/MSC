<script setup lang="ts">
/**
 * 还款结果（模板：结果页）
 * 线上：还款成功，额度已恢复；线下：已提交，待运营商确认到账
 */
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MAmount, MEmpty, MField, MFieldGrid, MFooterBar, MPage } from '@/components/msc';
import { store } from '@/data/store';
import { repayOrders } from '@/data/services';

const route = useRoute();
const router = useRouter();
const order = computed(() => repayOrders.find((o) => o.id === route.params.orderId));
const account = computed(() => store.accounts.find((a) => a.id === order.value?.accountId));
const paid = computed(() => order.value?.status === 'paid');
const creditWallet = computed(() => account.value?.wallets.find((w) => w.type === 'credit'));
</script>

<template>
  <MPage title="还款结果" back-to="/fund">
    <template v-if="order">
      <div class="result">
        <van-icon :name="paid ? 'checked' : 'clock'" size="56" :color="paid ? 'var(--m-success)' : 'var(--m-warning)'" />
        <p class="result__title">{{ paid ? '还款成功' : '已提交，待运营商确认' }}</p>
        <MAmount :value="order.total" size="xl" />
        <p class="result__desc">
          <template v-if="paid">
            铺借额度已恢复<template v-if="creditWallet?.status === 'enabled'">，钱包已恢复正常使用</template>。还款成功通知将通过信天翁发送。
          </template>
          <template v-else>运营商确认收款后自动恢复铺借额度；若被拒绝，需要重新发起还款。</template>
        </p>
      </div>

      <MFieldGrid class="result__info">
        <MField label="还款单号" :value="order.id" />
        <MField label="支付方式" :value="order.method === 'online' ? '线上支付' : '线下支付'" />
        <MField label="运营商" :value="account?.operatorName" />
        <MField label="提交时间" :value="order.createdAt" />
        <MField v-if="order.voucherName" label="还款凭证" :value="order.voucherName" />
      </MFieldGrid>
    </template>
    <MEmpty v-else description="还款单不存在" />

    <template #footer>
      <MFooterBar variant="plain">
        <van-button plain type="primary" @click="router.replace('/')">返回首页</van-button>
        <van-button type="primary" @click="router.replace('/fund')">查看资金</van-button>
      </MFooterBar>
    </template>
  </MPage>
</template>

<style scoped>
.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 16px 24px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
  text-align: center;
}

.result__title {
  font-size: var(--m-font-18);
  line-height: var(--m-lh-18);
  font-weight: var(--m-weight-medium);
}

.result__desc {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.result__info {
  background: var(--m-bg-card);
}
</style>
