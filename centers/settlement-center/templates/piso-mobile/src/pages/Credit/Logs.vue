<script setup lang="ts">
/** 铺借额度 · 修改记录（时间线） */
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { MEmpty, MPage } from '@/components/msc';
import { store } from '@/data/store';

const route = useRoute();
const credit = computed(() => store.credits.find((c) => c.id === route.params.id));
const logs = computed(() => store.creditLogs.filter((l) => l.creditId === route.params.id));

</script>

<template>
  <MPage title="修改记录">
    <div v-if="credit" class="log-head">
      <p class="log-head__name">{{ credit.customerName }}</p>
      <p class="log-head__sub">{{ credit.customerCode }} · {{ credit.productLines.join('、') }}</p>
    </div>

    <MEmpty v-if="!logs.length" description="暂无修改记录" />
    <div v-else class="log-list">
      <van-steps direction="vertical" :active="0" active-color="var(--m-primary)">
        <van-step v-for="l in logs" :key="l.id">
          <div class="log">
            <div class="log__top">
              <span class="log__time">更新时间 {{ l.time }}</span>
            </div>
            <p class="log__who">更新人 {{ l.operator }}</p>
            <ul class="log__changes">
              <li v-for="c in l.changes" :key="c.field">
                <span class="log__field">{{ c.field }}</span>
                <template v-if="c.from"><s class="log__from">{{ c.from }}</s> → </template>
                <span class="log__to">{{ c.to }}</span>
              </li>
            </ul>
          </div>
        </van-step>
      </van-steps>
    </div>
  </MPage>
</template>

<style scoped>
.log-head,
.log-list {
  padding: 12px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}

.log-head__name {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
}

.log-head__sub {
  margin-top: 2px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.log-list :deep(.van-steps) {
  padding-left: 24px;
}

.log {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.log__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.log__time,
.log__who {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.log__changes {
  margin: 4px 0 0;
  padding: 8px 12px;
  list-style: none;
  background: var(--m-fill-1);
  border-radius: var(--m-radius-ctrl);
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-1);
}

.log__changes li + li {
  margin-top: 4px;
}

.log__field {
  display: inline-block;
  min-width: 48px;
  color: var(--m-text-3);
}

.log__from {
  color: var(--m-text-3);
}
</style>
