<script setup lang="ts">
/**
 * KPI 指标卡（样式与 BoardShell 看板总览一致）：
 * fill-1 底、圆角 8、图标芯片浅底（accent + 1a）+ 同色深图标、无阴影。
 */
import type { Component } from 'vue';

export interface KpiItem {
  key: string;
  label: string;
  value: string | number;
  unit?: string;
  sub?: string;
  /** 强调色（hex，用于图标芯片） */
  accent: string;
  icon: Component;
}

withDefaults(defineProps<{ items: KpiItem[]; hideSub?: boolean; columns?: number }>(), { hideSub: false, columns: 0 });
</script>

<template>
  <div class="pg-sqb__kpis" :style="columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined">
    <div v-for="k in items" :key="k.key" class="pg-sqb__kpi">
      <div class="pg-sqb__kpi-head">
        <span class="pg-sqb__kpi-label">{{ k.label }}</span>
        <span class="pg-sqb__kpi-chip" :style="{ backgroundColor: k.accent + '1a', color: k.accent }">
          <component :is="k.icon" />
        </span>
      </div>
      <div class="pg-sqb__kpi-value">
        {{ k.value }}<span v-if="k.unit" class="pg-sqb__kpi-unit">{{ k.unit }}</span>
      </div>
      <div v-if="k.sub && !hideSub" class="pg-sqb__kpi-sub">{{ k.sub }}</div>
    </div>
  </div>
</template>

<style scoped>
.pg-sqb__kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}
.pg-sqb__kpi {
  background: var(--color-fill-1);
  border-radius: var(--border-radius-large);
  padding: 16px;
}
.pg-sqb__kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pg-sqb__kpi-label {
  font-size: 13px;
  color: var(--color-text-2);
}
.pg-sqb__kpi-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: calc(var(--border-radius-large) + 2px);
  font-size: 20px;
  flex-shrink: 0;
}
.pg-sqb__kpi-chip :deep(svg) {
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.pg-sqb__kpi-value {
  margin: 14px 0 8px;
  font-size: 28px;
  font-weight: 600;
  line-height: 1;
  color: var(--color-text-1);
}
.pg-sqb__kpi-unit {
  margin-left: 4px;
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-3);
}
.pg-sqb__kpi-sub {
  font-size: 12px;
  color: var(--color-text-3);
  padding-top: 10px;
  border-top: 1px solid var(--color-border-2);
}
</style>
