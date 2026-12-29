<script setup lang="ts">
/** 小问号提示：鼠标悬停显示文字气泡（样式与 a-form-item 自带 tooltip 图标一致，用于标题、分区标题等无法用 form-item tooltip 的位置） */
import { IconQuestionCircle } from '@arco-design/web-vue/es/icon';

defineProps<{ text: string }>();
</script>

<template>
  <a-tooltip :content="text">
    <span class="hint" tabindex="0" role="img" :aria-label="text"><IconQuestionCircle /></span>
  </a-tooltip>
</template>

<style scoped>
.hint {
  display: inline-flex;
  align-items: center;
  margin-left: 4px;
  color: var(--color-fill-5);
  vertical-align: middle;
  cursor: help;
}
.hint:focus-visible {
  outline: 1px solid var(--color-fill-5);
  outline-offset: 2px;
  border-radius: var(--border-radius-small);
}
</style>
