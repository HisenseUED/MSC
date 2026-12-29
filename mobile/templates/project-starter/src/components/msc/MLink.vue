<script setup lang="ts">
/** 文字按钮：主色 14/20，用于卡片底部操作；disabled 时置灰 */
withDefaults(defineProps<{ disabled?: boolean; danger?: boolean }>(), { disabled: false, danger: false });
defineEmits<{ click: [e: MouseEvent] }>();
</script>

<template>
  <button
    type="button"
    class="m-link"
    :class="{ 'm-link--danger': danger }"
    :disabled="disabled"
    @click.stop="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.m-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  min-height: 32px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-primary);
  cursor: pointer;
}

.m-link:active {
  color: var(--m-primary-active);
}

.m-link--danger {
  color: var(--m-danger);
}

.m-link:disabled {
  color: var(--m-text-4);
  cursor: not-allowed;
}
</style>
