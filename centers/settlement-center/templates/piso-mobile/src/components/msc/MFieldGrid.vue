<script setup lang="ts">
/**
 * 键值网格：浅灰底（fill-1）、圆角 4、内边距 12，默认 2 列。
 * 320 宽下 3 列会挤，3 列只在字段值都很短（如「是/否」「T+0」「3%」）时使用。
 */
withDefaults(defineProps<{ cols?: 2 | 3; plain?: boolean }>(), { cols: 2, plain: false });
</script>

<template>
  <div class="m-field-grid" :class="{ 'm-field-grid--plain': plain }" :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }">
    <slot />
  </div>
</template>

<style scoped>
.m-field-grid {
  display: grid;
  gap: 12px 12px;
  padding: 12px;
  background: var(--m-fill-1);
  border-radius: var(--m-radius-ctrl);
}

.m-field-grid--plain {
  padding: 0;
  background: none;
}
</style>
