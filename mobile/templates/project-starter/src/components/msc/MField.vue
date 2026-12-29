<script setup lang="ts">
/**
 * 只读字段：label 在上（12/18 text-3）、值在下（14/20 text-1）。
 * 用于卡片里的键值网格；外层用 MFieldGrid 排列。
 */
defineProps<{ label?: string; value?: string | number }>();
</script>

<template>
  <div class="m-field">
    <span class="m-field__label"><slot name="label">{{ label }}</slot></span>
    <span class="m-field__value"><slot>{{ value ?? '—' }}</slot></span>
  </div>
</template>

<style scoped>
.m-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.m-field__label {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.m-field__value {
  overflow: hidden;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-text-1);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
