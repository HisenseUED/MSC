<script setup lang="ts">
/**
 * 占位页：本期未实现的菜单页面，统一显示空状态。
 */
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IconPlus } from '@arco-iconbox/vue-pangea-mobile';

const route = useRoute();
const router = useRouter();
const title = computed(() => (route.meta.title as string) || '');
const createPath = computed(() => route.meta.createPath as string | undefined);
const createText = computed(() => (route.meta.createText as string) || '新建');

function goCreate() {
  if (createPath.value) router.push(createPath.value);
}
</script>

<template>
  <div class="pg-placeholder">
    <div class="pg-placeholder__header">
      <h2 class="pg-placeholder__title">{{ title }}</h2>
      <a-button v-if="createPath" type="primary" @click="goCreate">
        <template #icon><IconPlus /></template>
        {{ createText }}
      </a-button>
    </div>
    <div class="pg-placeholder__body">
      <a-empty description="本页面暂未纳入本期原型范围" />
    </div>
  </div>
</template>

<style scoped>
.pg-placeholder {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--color-bg-1);
}

.pg-placeholder__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
  flex-shrink: 0;
}

.pg-placeholder__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
}

.pg-placeholder__body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
