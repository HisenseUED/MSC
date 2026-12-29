<script setup lang="ts">
/**
 * 账务归属转移（P2，运营商视角）· 列表（模板：卡片列表页）
 * 结算中心 / 结算管理 / 账务归属转移
 * 商家列表，按所属销售组织筛选，点卡片「账务归属转移」进入录入页。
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
/** 搜索商家：按商家名称或编码包含过滤，可与销售组织叠加 */
const list = computed(() => {
  const k = keyword.value.trim();
  return store.merchantAccounts.filter(
    (m) => (org.value === 'all' || m.salesOrg === org.value) && (!k || m.name.includes(k) || m.code.includes(k)),
  );
});

// 列表只展示预付款、返利两类余额概览（与原型一致）
const overview = (m: (typeof store.merchantAccounts)[number]) => ({
  prepay: m.buckets.filter((b) => b.wallet === 'prepay').reduce((s, b) => s + b.balance, 0),
  rebate: m.buckets.filter((b) => b.wallet === 'rebate').reduce((s, b) => s + b.balance, 0),
});
</script>

<template>
  <MPage title="账务归属转移">
    <template #sticky>
      <MSearch v-model="keyword" bar placeholder="搜索商家名称 / 编码" />
      <MFilterBar>
        <van-dropdown-item v-model="org" :options="orgOptions" :title-class="org !== 'all' ? 'is-selected' : ''" />
      </MFilterBar>
    </template>

    <MSection>
      <MEmpty v-if="!list.length" description="没有符合条件的商家" />

      <MCard v-for="m in list" :key="m.id">
        <template #header>
          <div class="tf-head">
            <p class="tf-head__name">{{ m.name }}</p>
            <p class="tf-head__code">商家编码 {{ m.code }} · {{ m.salesOrg }}</p>
          </div>
        </template>
        <MFieldGrid>
          <MField label="预付款钱包余额"><MAmount :value="overview(m).prepay" size="sm" /></MField>
          <MField label="返利钱包余额"><MAmount :value="overview(m).rebate" size="sm" /></MField>
        </MFieldGrid>
        <template #actions>
          <van-button plain type="primary" size="small" @click="router.push(`/transfer/${m.id}`)">账务归属转移</van-button>
        </template>
      </MCard>
    </MSection>
  </MPage>
</template>

<style scoped>
.tf-head {
  min-width: 0;
}

.tf-head__name {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
}

.tf-head__code {
  margin-top: 2px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
