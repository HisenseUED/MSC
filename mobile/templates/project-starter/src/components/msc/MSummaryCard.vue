<script setup lang="ts">
/**
 * 汇总卡 · Figma 金额汇总卡（2537:10956）：白底圆角 8，上下 24 左右 12，内容居中。
 * label 14/20 → 金额 xl（22/32/22）→ 说明 12/18。
 */
import MAmount from './MAmount.vue';

withDefaults(
  defineProps<{
    label: string;
    value: number;
    tone?: 'auto' | 'danger';
    align?: 'center' | 'left';
  }>(),
  { tone: 'danger', align: 'center' },
);
</script>

<template>
  <div class="m-summary" :class="`m-summary--${align}`">
    <p class="m-summary__label">{{ label }}</p>
    <MAmount :value="value" size="xl" :tone="tone" />
    <div v-if="$slots.default" class="m-summary__desc"><slot /></div>
    <div v-if="$slots.extra" class="m-summary__extra"><slot name="extra" /></div>
  </div>
</template>

<style scoped>
.m-summary {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 12px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
  text-align: center;
}

.m-summary--left {
  align-items: flex-start;
  text-align: left;
}

.m-summary__label {
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-text-1);
}

.m-summary__desc {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 24px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.m-summary__extra {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin-top: 8px;
}

.m-summary--left .m-summary__extra {
  justify-content: flex-start;
}
</style>
