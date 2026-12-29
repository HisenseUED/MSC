<script setup lang="ts">
/**
 * 模块标题（业务稿 Figma 5350:5729）：左标题 16/22 Medium，右侧操作可选。
 * 操作：actionText（12 Medium 主色，可带 12 图标）；自定义内容用 #extra 插槽（如灰色“共 N 条”）。
 * 没有 actionText 也没有 #extra 时只显示标题。
 */
withDefaults(
  defineProps<{ title: string; actionText?: string; actionIcon?: 'refresh' | 'none'; loading?: boolean; disabled?: boolean }>(),
  { actionText: '', actionIcon: 'none', loading: false, disabled: false },
);
defineEmits<{ action: [] }>();
</script>
<template>
  <div class="m-st">
    <h2 class="m-st__title">{{ title }}</h2>
    <button v-if="actionText" type="button" class="m-st__action" :disabled="disabled || loading" @click="$emit('action')">
      <van-loading v-if="loading" size="12" color="var(--m-primary)" />
      <svg v-else-if="actionIcon === 'refresh'" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path
          d="M11.53.75c.26 0 .47.21.47.47 0 .12-.05.24-.14.33l-.97.97A5.97 5.97 0 0 1 12 6a6 6 0 0 1-6 6 .75.75 0 0 1 0-1.5A4.5 4.5 0 0 0 10.5 6c0-.88-.25-1.7-.69-2.4l-1.01 1.01a.47.47 0 0 1-.8-.33V1.22c0-.26.2-.47.47-.47h3.06ZM6 0a.75.75 0 0 1 0 1.5A4.5 4.5 0 0 0 1.5 6c0 .88.25 1.7.69 2.4l1.01-1.01a.47.47 0 0 1 .8.33v3.07c0 .26-.2.47-.47.47H.47A.47.47 0 0 1 .14 10.45l.97-.97A5.97 5.97 0 0 1 0 6a6 6 0 0 1 6-6Z"
          fill="currentColor"
        />
      </svg>
      {{ actionText }}
    </button>
    <div v-else-if="$slots.extra" class="m-st__extra"><slot name="extra" /></div>
  </div>
</template>
<style scoped>
.m-st {
  display: flex;
  align-items: center;
  gap: 10px;
}
.m-st__title {
  flex: 1 0 0;
  min-width: 0;
  margin: 0;
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.m-st__action {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: none;
  font: inherit;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  font-weight: var(--m-weight-medium);
  color: var(--m-primary);
  white-space: nowrap;
}
.m-st__action:disabled { opacity: 0.4; }
.m-st__extra {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: none;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
