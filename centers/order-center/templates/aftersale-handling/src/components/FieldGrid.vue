<script setup lang="ts">
/** 只读字段栅格：label 在上 / 值在下，默认 3 列，空值统一占位 “—”（详情页规范） */
defineProps<{ items: { label: string; value?: string | number | null; full?: boolean }[] }>();
const show = (v: unknown) => (v === undefined || v === null || v === '' ? '—' : String(v));
</script>

<template>
  <a-row :gutter="16" class="pg-field-grid">
    <a-col v-for="it in items" :key="it.label" :xs="24" :sm="it.full ? 24 : 12" :lg="it.full ? 24 : 8">
      <div class="pg-field-grid__item">
        <div class="pg-field-grid__label">{{ it.label }}</div>
        <div class="pg-field-grid__value"><slot :name="it.label" :item="it">{{ show(it.value) }}</slot></div>
      </div>
    </a-col>
  </a-row>
</template>

<style scoped>
.pg-field-grid__item {
  margin-bottom: 20px;
}
.pg-field-grid__label {
  margin-bottom: 4px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-field-grid__value {
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
  overflow-wrap: anywhere;
  white-space: pre-line;
}
</style>
