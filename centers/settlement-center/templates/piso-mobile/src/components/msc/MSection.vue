<script setup lang="ts">
/**
 * 区块：MSectionTitle（业务稿 5350:5729）+ 内容，标题与内容间距 8。
 * 右侧操作：actionText / actionIcon / loading / disabled + @action，或 #extra 插槽（灰字说明）。
 */
import MSectionTitle from './MSectionTitle.vue';
defineProps<{ title?: string; actionText?: string; actionIcon?: 'refresh' | 'none'; loading?: boolean; disabled?: boolean }>();
defineEmits<{ action: [] }>();
</script>
<template>
  <section class="m-section">
    <MSectionTitle
      v-if="title"
      :title="title"
      :action-text="actionText"
      :action-icon="actionIcon"
      :loading="loading"
      :disabled="disabled"
      @action="$emit('action')"
    >
      <template v-if="$slots.extra" #extra><slot name="extra" /></template>
    </MSectionTitle>
    <slot />
  </section>
</template>
<style scoped>
.m-section {
  display: flex;
  flex-direction: column;
  gap: var(--m-block-gap);
}
</style>
