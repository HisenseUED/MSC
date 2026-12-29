<script setup lang="ts">
/** Demo 入口：模拟信天翁 APP 内的跳转入口 */
import { useRouter } from 'vue-router';
import { toast } from '@/utils/feedback';
import { MPage } from '@/components/msc';

const router = useRouter();

/** 目录：按原型页面名称平铺（顺序同原型目录） */
const items = [
  { name: '银联商户号管理', to: '/merchant' },
  { name: '铺借额度维护', to: '/credit' },
  { name: '分销商铺借额度还款', to: '/repay/acc-b2' },
  { name: '分销商资金', to: '/fund' },
  { name: '分销商上账', to: '/posting' },
  { name: '分销商现金退款', to: '/refund' },
  { name: '账务归属转移', to: '/transfer' },
  { name: '转款清账记录表', to: '/ledger' },
];

const go = (to: string) => {
  if (to) router.push(to);
  else toast('P2 阶段提供');
};
</script>

<template>
  <MPage title="结算中心" :show-back="false">
    <div class="entry-hero">
      <p class="entry-hero__title">PISO 资金返利在线</p>
      <p class="entry-hero__sub">移动端 Demo · 数据为模拟数据</p>
    </div>

    <van-cell-group inset class="entry-group">
      <van-cell v-for="item in items" :key="item.name" :title="item.name" is-link @click="go(item.to)" />
    </van-cell-group>
  </MPage>
</template>

<style scoped>
.entry-hero {
  padding: 20px 12px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}

.entry-hero__title {
  font-size: var(--m-font-18);
  line-height: var(--m-lh-18);
  font-weight: var(--m-weight-medium);
}

.entry-hero__sub {
  margin-top: 4px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.entry-group {
  margin: 0;
  border-radius: var(--m-radius-card);
}
</style>
