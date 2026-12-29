<script setup lang="ts">
import { t } from '@/i18n';
/** 页头返回箭头：无底色、无边框，悬停出现浅灰底（新建 / 查看页共用） */
import { IconLeft } from '@arco-design/web-vue/es/icon';

defineEmits<{ (e: 'click'): void }>();
</script>

<template>
  <button class="back" type="button" :title="t('返回')" :aria-label="t('返回')" @click="$emit('click')"><IconLeft /></button>
</template>

<style scoped>
.back {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  padding: 0;
  color: var(--color-text-2);
  background: transparent;
  border: 0;
  border-radius: var(--border-radius-medium);
  cursor: pointer;
}
.back:hover {
  background: var(--color-fill-2);
}
</style>
