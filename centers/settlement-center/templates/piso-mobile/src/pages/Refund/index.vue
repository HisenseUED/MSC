<script setup lang="ts">
/**
 * 分销商现金退款（P2，运营商视角）· 列表（模板：卡片列表页）
 * 结算中心 / 结算管理 / 分销商现金退款
 * 商家列表（展示预付款、充值卡余额），点「退款」进入退款录入。返利不退，不在概览。
 */
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { MAmount, MCard, MEmpty, MField, MFieldGrid, MFilterBar, MPage, MSearch, MSection } from '@/components/msc';
import { store } from '@/data/store';

const router = useRouter();

const org = ref('all');
const orgOptions = computed(() => [
  { text: '全部销售组织', value: 'all' },
  ...[...new Set(store.merchantAccounts.map((m) => m.salesOrg))].map((o) => ({ text: o, value: o })),
]);

const keyword = ref('');
/** 搜索商家：按商家名称或编码包含过滤 */
const list = computed(() => {
  const k = keyword.value.trim();
  return store.merchantAccounts.filter(
    (m) => (org.value === 'all' || m.salesOrg === org.value) && (!k || m.name.includes(k) || m.code.includes(k)),
  );
});

const overview = (m: (typeof store.merchantAccounts)[number]) => ({
  prepay: m.buckets.filter((b) => b.wallet === 'prepay').reduce((s, b) => s + b.balance, 0),
  card: m.buckets.filter((b) => b.wallet === 'card').reduce((s, b) => s + b.balance, 0),
});
</script>

<template>
  <MPage title="分销商现金退款">
    <template #sticky>
      <MSearch v-model="keyword" bar placeholder="搜索商家名称 / 编码" />
      <MFilterBar>
        <van-dropdown-item v-model="org" :options="orgOptions" />
      </MFilterBar>
    </template>

    <MSection title="商家列表">
      <template #extra>共 {{ list.length }} 个</template>
      <MEmpty v-if="!list.length" description="没有符合条件的商家" />

      <MCard v-for="m in list" :key="m.id">
        <template #header>
          <div class="rf-head">
            <p class="rf-head__name">{{ m.name }}</p>
            <p class="rf-head__code">商家编码 {{ m.code }} · {{ m.salesOrg }}</p>
          </div>
        </template>
        <MFieldGrid>
          <MField label="预付款钱包余额"><MAmount :value="overview(m).prepay" size="sm" /></MField>
          <MField label="充值卡钱包余额"><MAmount :value="overview(m).card" size="sm" /></MField>
        </MFieldGrid>
        <template #actions>
          <van-button plain type="primary" size="small" @click="router.push(`/refund/${m.id}`)">退款</van-button>
        </template>
      </MCard>
    </MSection>
  </MPage>
</template>

<style scoped>
.rf-head {
  min-width: 0;
}

.rf-head__name {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
}

.rf-head__code {
  margin-top: 2px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
