<script setup lang="ts">
/**
 * 底部操作栏 · Figma CTA button（2537:11034）+ 信天翁按钮规范（26:2291）
 * pt16 / px16 / pb4 + 安全区；按钮 44 高、胶囊。
 * 双按钮：左次按钮用 plain primary（描边），右主按钮 primary。
 * - plain：Figma 原样（透明底，按钮浮在灰底上），用于收银台这类单按钮页
 * - bar：透明底、无描边（与页面灰底一体），用于左侧带合计信息 / 多按钮的录入页
 */
withDefaults(defineProps<{ variant?: 'plain' | 'bar' }>(), { variant: 'bar' });
</script>

<template>
  <footer class="m-footer" :class="`m-footer--${variant}`">
    <div v-if="$slots.summary" class="m-footer__summary"><slot name="summary" /></div>
    <div class="m-footer__actions"><slot /></div>
  </footer>
</template>

<style scoped>
.m-footer {
  flex: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 16px calc(4px + env(safe-area-inset-bottom));
}

.m-footer--bar {
  padding-top: 8px;
  padding-bottom: calc(8px + env(safe-area-inset-bottom));
}

.m-footer__summary {
  flex: 1;
  min-width: 0;
}

.m-footer__actions {
  display: flex;
  flex: 1;
  gap: 12px;
}

.m-footer__summary + .m-footer__actions {
  flex: none;
}

/* 底部 CTA：44 高胶囊（信天翁按钮规范 26:2291 large） */
.m-footer__actions :deep(.van-button) {
  flex: 1;
  min-width: 96px;
  height: 44px;
}
</style>
