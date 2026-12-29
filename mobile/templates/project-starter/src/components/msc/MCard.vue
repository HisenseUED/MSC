<script setup lang="ts">
/**
 * 卡片 · Figma 白卡（2537:10977）：白底、圆角 8、内边距 12、内部间距 12
 * 插槽：header（标题行）、default（内容）、actions（底部操作按钮，右下角右对齐，无分割线）；主要按钮 <van-button plain type="primary" size="small">（线框绿 32）、次要按钮 <van-button plain class="m-btn-gray" size="small">（线框灰 32），多个按钮间距 8
 */
withDefaults(defineProps<{ clickable?: boolean }>(), { clickable: false });
defineEmits<{ click: [] }>();
</script>

<template>
  <div class="m-card" :class="{ 'm-card--clickable': clickable }" @click="$emit('click')">
    <div v-if="$slots.header" class="m-card__header"><slot name="header" /></div>
    <slot />
    <div v-if="$slots.actions" class="m-card__actions"><slot name="actions" /></div>
  </div>
</template>

<style scoped>
.m-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: var(--m-card-padding);
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}

.m-card--clickable:active {
  background: var(--m-fill-1);
}

.m-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.m-card__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
</style>
