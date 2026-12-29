<script setup lang="ts">
defineProps<{ label: string; full?: boolean }>();
</script>

<template>
  <div class="kv-item" :class="{ 'kv-item--full': full }">
    <div class="kv-item__k">{{ label }}</div>
    <div class="kv-item__v"><slot>—</slot></div>
  </div>
</template>

<style scoped>
.kv-item {
  min-width: 0;
}
.kv-item--full {
  grid-column: 1 / -1;
}
.kv-item__k {
  margin-bottom: 4px;
  font-size: 12px;
  line-height: 20px;
  color: var(--color-text-3);
}
.kv-item__v {
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
  word-break: break-word;
}
</style>
