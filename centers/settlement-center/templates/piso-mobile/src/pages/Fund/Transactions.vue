<script setup lang="ts">
/**
 * 交易流水（模板：卡片列表页 · 筛选条吸顶 + 上拉加载）
 * 筛选栏（原型屏 3）：交易时间 / 业务类型（交易大类）/ 交易类型（交易小类）
 */
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { MAmount, MCard, MEmpty, MField, MFilterBar, MPage } from '@/components/msc';
import { TODAY, daysBetween, store } from '@/data/store';

const route = useRoute();
const accountId = computed(() => String(route.params.accountId));


const all = computed(() => store.transactions.filter((t) => t.accountId === accountId.value));

const period = ref('all');
const category = ref('all');
const subType = ref('all');
const periodOptions = [
  { text: '交易时间', value: 'all' },
  { text: '近 7 天', value: '7' },
  { text: '近 30 天', value: '30' },
  { text: '近 90 天', value: '90' },
];
const uniq = (arr: string[]) => [...new Set(arr)];
const categoryOptions = computed(() => [{ text: '业务类型', value: 'all' }, ...uniq(all.value.map((t) => t.category)).map((v) => ({ text: v, value: v }))]);
const subTypeOptions = computed(() => [{ text: '交易类型', value: 'all' }, ...uniq(all.value.map((t) => t.subType)).map((v) => ({ text: v, value: v }))]);

const filtered = computed(() =>
  all.value.filter((t) => {
    if (category.value !== 'all' && t.category !== category.value) return false;
    if (subType.value !== 'all' && t.subType !== subType.value) return false;
    if (period.value !== 'all' && daysBetween(t.time.slice(0, 10), TODAY) > Number(period.value)) return false;
    return true;
  }),
);

const income = computed(() => filtered.value.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0));
const expense = computed(() => filtered.value.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));

// 上拉加载（mock 分页，每页 5 条）
const PAGE = 5;
const shown = ref(PAGE);
const loading = ref(false);
const finished = computed(() => shown.value >= filtered.value.length);
const visible = computed(() => filtered.value.slice(0, shown.value));

watch([period, category, subType], () => {
  shown.value = PAGE;
});

const onLoad = () => {
  window.setTimeout(() => {
    shown.value += PAGE;
    loading.value = false;
  }, 400);
};

</script>

<template>
  <MPage title="交易流水">
    <template #sticky>
      <MFilterBar>
        <van-dropdown-item v-model="period" :options="periodOptions" :title-class="period !== 'all' ? 'is-selected' : ''" />
        <van-dropdown-item v-model="category" :options="categoryOptions" :title-class="category !== 'all' ? 'is-selected' : ''" />
        <van-dropdown-item v-model="subType" :options="subTypeOptions" :title-class="subType !== 'all' ? 'is-selected' : ''" />
      </MFilterBar>
    </template>

    <div class="tx-sum">
      <MField label="支出金额"><MAmount :value="expense" size="md" /></MField>
      <MField label="收入金额"><MAmount :value="income" size="md" /></MField>
    </div>

    <MEmpty v-if="!filtered.length" description="当前筛选条件下没有流水" />

    <van-list v-else v-model:loading="loading" :finished="finished" finished-text="没有更多了" class="tx-list" @load="onLoad">
      <MCard v-for="t in visible" :key="t.id" class="tx-card">
        <template #header>
          <!-- 左：交易类型（14/20 Medium）/ 时间 / 订单号 · 型号（12/18 text-3），间距 0；右：金额，与左侧三行上下居中 -->
          <div class="tx-main">
            <span class="tx-type">{{ t.subType }}</span>
            <p class="tx-time">{{ t.time }}</p>
            <p class="tx-meta">{{ t.orderNo }} · {{ t.model }}</p>
          </div>
          <MAmount :value="t.amount" size="md" show-plus />
        </template>
      </MCard>
    </van-list>
  </MPage>
</template>

<style scoped>
.tx-sum {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 12px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}


.tx-list {
  display: flex;
  flex-direction: column;
  gap: var(--m-block-gap);
}

.tx-list :deep(.van-list__finished-text),
.tx-list :deep(.van-list__loading) {
  line-height: 40px;
}

.tx-type {
  min-width: 0;
  overflow: hidden;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 头部：左侧类型+时间整体与右侧金额上下居中 */
.tx-card :deep(.m-card__header) {
  align-items: center;
}
.tx-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0;
  min-width: 0;
}
.tx-meta {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.tx-time {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* 订单号 · 型号：型号较长时换行显示，不截断（字段必须完整可见） */
.tx-meta {
  word-break: break-all;
}
.tx-time {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
