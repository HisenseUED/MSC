<script setup lang="ts">
/** 审批页中间内容的分区：标题 + 内容，分区间 1px 分隔（与表单页模块样式一致） */
defineProps<{ title: string }>();
</script>
<template>
  <section class="pg-aps">
    <div class="pg-aps__title">{{ title }}</div>
    <slot />
  </section>
</template>
<style scoped>
.pg-aps { padding-bottom: 20px; margin-bottom: 20px; border-bottom: 1px solid var(--color-border-2); }
.pg-aps:last-child { padding-bottom: 0; margin-bottom: 0; border-bottom: none; }
.pg-aps__title { margin-bottom: 12px; font-size: 15px; font-weight: 600; color: var(--color-text-1); }
.pg-aps :deep(.pg-aps__lab) { margin-bottom: 6px; font-size: 14px; line-height: 22px; color: var(--color-text-2); }
.pg-aps :deep(.pg-aps__val) { min-height: 32px; margin-bottom: 8px; line-height: 32px; color: var(--color-text-1); word-break: break-all; }
</style>
