<script setup lang="ts">
import { t } from '@/i18n';
/**
 * MSC 筛选区栅格：Arco 24 栅格响应式列数 + 默认只显示一行 + 展开/收起
 * 收起态操作列用 auto 轨道，防止窄屏下按钮压到相邻筛选项。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { IconDoubleDown, IconDoubleUp, IconRefresh, IconSearch } from '@arco-iconbox/vue-pangea-mobile';

export interface FilterDef {
  key: string;
  label: string;
}

const props = defineProps<{ defs: FilterDef[] }>();
const emit = defineEmits<{ (e: 'query'): void; (e: 'reset'): void }>();

const winWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1440);
function onResize() {
  winWidth.value = window.innerWidth;
}
onMounted(() => window.addEventListener('resize', onResize));
onBeforeUnmount(() => window.removeEventListener('resize', onResize));

const cols = computed(() => {
  const w = winWidth.value;
  if (w >= 1600) return 6;
  if (w >= 1200) return 4;
  if (w >= 768) return 3;
  if (w >= 576) return 2;
  return 1;
});

const expanded = ref(false);
const collapsedCount = computed(() => Math.max(1, cols.value - 1));
const hasMore = computed(() => props.defs.length > collapsedCount.value);
const visible = computed(() => (expanded.value ? props.defs : props.defs.slice(0, collapsedCount.value)));
const template = computed(() =>
  expanded.value
    ? `repeat(${cols.value}, minmax(0, 1fr))`
    : `repeat(${collapsedCount.value}, minmax(0, 1fr)) auto`,
);
</script>

<template>
  <div class="pg-filter-grid pg-filter-panel" :class="{ 'pg-filter-grid--collapsed': !expanded }" :style="{ gridTemplateColumns: template }">
    <div v-for="def in visible" :key="def.key" class="pg-filter-item">
      <label class="pg-filter-label">{{ def.label }}</label>
      <slot name="field" :def="def" />
    </div>
    <div class="pg-filter-action">
      <a-link v-if="hasMore" class="pg-filter-toggle" @click="expanded = !expanded">
        {{ expanded ? t('收起') : t('展开') }}
        <IconDoubleUp v-if="expanded" />
        <IconDoubleDown v-else />
      </a-link>
      <a-button @click="emit('reset')">
        <template #icon><IconRefresh /></template>
        {{ t('重置') }}
      </a-button>
      <a-button type="primary" @click="emit('query')">
        <template #icon><IconSearch /></template>
        {{ t('查询') }}
      </a-button>
    </div>
  </div>
</template>

<style scoped>
/* 筛选面板容器（MSC 统一要求）：fill-1 底 + 1px border-3 + 中圆角 + 内边距 12 */
.pg-filter-panel {
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-3);
  border-radius: var(--border-radius-medium);
  padding: 12px;
}
.pg-filter-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 0 12px;
}
.pg-filter-item {
  min-width: 0;
  padding-bottom: 12px;
}
.pg-filter-label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-filter-item :deep(.arco-select-view-single),
.pg-filter-item :deep(.arco-picker),
.pg-filter-item :deep(.arco-input-wrapper) {
  width: 100%;
}
.pg-filter-action {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 28px;
  padding-bottom: 12px;
}
.pg-filter-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
}
.pg-filter-grid:not(.pg-filter-grid--collapsed) .pg-filter-action {
  grid-column: -2 / -1;
}
</style>
