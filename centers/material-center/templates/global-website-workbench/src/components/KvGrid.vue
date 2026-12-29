<script setup lang="ts">
/** 只读字段网格：label 在上、值在下（文本样式，不用禁用输入框）；columns 默认 3 */
withDefaults(defineProps<{ columns?: number }>(), { columns: 3 });
</script>

<template>
  <div class="kv" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"><slot /></div>
</template>

<style scoped>
.kv {
  display: grid;
  gap: 16px 24px;
}
@media (max-width: 1279px) {
  .kv {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  }
}
</style>
