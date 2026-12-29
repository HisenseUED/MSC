<script setup lang="ts">
import { t } from '@/i18n';
/** 流程动态：每个动作自动写入「时间 + 动作 + 结果状态」，倒序展示（最新在上） */
import { computed } from 'vue';
import type { LogItem } from '@/data/mock';

const props = defineProps<{ logs: LogItem[] }>();
const list = computed(() => props.logs.slice().reverse());
</script>

<template>
  <a-timeline>
    <a-timeline-item v-for="(l, i) in list" :key="i" :dot-color="i === 0 ? 'rgb(var(--primary-6))' : undefined">
      <div class="tl__text" :class="{ 'is-active': i === 0 }">{{ t(l.a) }}</div>
      <div class="tl__time">{{ l.t }}</div>
    </a-timeline-item>
  </a-timeline>
</template>

<style scoped>
.tl__text {
  font-size: 13px;
  line-height: 20px;
  color: var(--color-text-2);
}
.tl__text.is-active {
  color: var(--color-text-1);
  font-weight: 500;
}
.tl__time {
  margin-top: 2px;
  font-size: 12px;
  color: var(--color-text-3);
}
</style>
