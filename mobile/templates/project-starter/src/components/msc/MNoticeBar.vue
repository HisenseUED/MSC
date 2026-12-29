<script setup lang="ts">
/**
 * 通知栏（信天翁 Figma 198:5223）
 * 4 种语义：warning（默认，橙）/ success（主色）/ danger（红）/ info（蓝）
 * 12/18 文字，px16 py8（单行带图标时高 34）；
 * 可选：喇叭图标 icon、关闭 closable、右箭头 arrow、wrap 多行（默认单行省略）、round 圆角 8（放进卡片 / 页面内时用）。
 * 关闭后触发 close 并自行隐藏。
 */
import { ref } from 'vue';
const props = withDefaults(
  defineProps<{
    type?: 'warning' | 'success' | 'danger' | 'info';
    text?: string;
    icon?: boolean;
    closable?: boolean;
    arrow?: boolean;
    wrap?: boolean;
    round?: boolean;
  }>(),
  { type: 'warning', text: '', icon: false, closable: false, arrow: false, wrap: false, round: false },
);
const emit = defineEmits<{ click: [e: MouseEvent]; close: [] }>();
const visible = ref(true);
const onClose = () => {
  visible.value = false;
  emit('close');
};
</script>
<template>
  <div
    v-if="visible"
    class="m-notice"
    :class="[`m-notice--${props.type}`, { 'm-notice--wrap': wrap, 'm-notice--round': round, 'm-notice--click': arrow }]"
    role="alert"
    @click="emit('click', $event)"
  >
    <svg v-if="icon" class="m-notice__ico" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8.29 2.02a.96.96 0 0 1 1.07.89v10.18a.96.96 0 0 1-1.52.62l-2.59-2.72a.2.2 0 0 0-.16-.07H3.84C2.82 10.93 2 10.08 2 9.05V6.95c0-1.04.82-1.88 1.84-1.88h1.25a.2.2 0 0 0 .16-.07l2.59-2.72a.96.96 0 0 1 .45-.26Zm.01 1.17L5.94 5.68a1.9 1.9 0 0 1-1.4.37H3.84a1 1 0 0 0-.88 1v2.1a1 1 0 0 0 .88 1h1.25c.16 0 .31.04.46.1.15.07.27.17.38.3l2.37 2.5a.1.1 0 0 0 .1.02.1.1 0 0 0 .02-.07V3.24a.1.1 0 0 0-.1-.05Zm3.32.15c.06.02.12.05.17.09a5.5 5.5 0 0 1 0 8.14.5.5 0 0 1-.67-.78 4.5 4.5 0 0 0 0-6.58.5.5 0 0 1 .5-.87Zm-1.24 1.84a.5.5 0 0 1 .35.12 3.6 3.6 0 0 1 0 5.4.5.5 0 0 1-.67-.74 2.6 2.6 0 0 0 0-3.9.5.5 0 0 1 .32-.88Z"
        fill="currentColor"
      />
    </svg>
    <span class="m-notice__text"><slot>{{ text }}</slot></span>
    <button v-if="closable" type="button" class="m-notice__btn" aria-label="关闭" @click.stop="onClose">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8.92 8l3.96 3.97a.65.65 0 0 1-.92.92L8 8.92l-3.97 3.96a.65.65 0 0 1-.91-.91L7.08 8 3.12 4.03a.65.65 0 0 1 .91-.91L8 7.08l3.97-3.96a.65.65 0 0 1 .91.91L8.92 8Z"
          fill="currentColor"
        />
      </svg>
    </button>
    <svg v-else-if="arrow" class="m-notice__btn" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </div>
</template>
<style scoped>
.m-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 34px;
  padding: 8px 16px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  background: var(--n-bg);
  color: var(--n-fg);
}
.m-notice--warning { --n-bg: var(--m-notice-warning-bg); --n-fg: var(--m-notice-warning-fg); }
.m-notice--success { --n-bg: var(--m-notice-success-bg); --n-fg: var(--m-notice-success-fg); }
.m-notice--danger { --n-bg: var(--m-notice-danger-bg); --n-fg: var(--m-notice-danger-fg); }
.m-notice--info { --n-bg: var(--m-notice-info-bg); --n-fg: var(--m-notice-info-fg); }
.m-notice--round { border-radius: 8px; }
.m-notice--click { cursor: pointer; }
.m-notice__ico,
.m-notice__btn { flex: none; }
.m-notice__btn {
  display: inline-flex;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
}
.m-notice__text {
  flex: 1 0 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.m-notice--wrap .m-notice__text {
  white-space: normal;
  word-break: break-word;
}
</style>
