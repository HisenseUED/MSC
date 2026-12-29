<script setup lang="ts">
/**
 * 页面独立按钮（信天翁 Figma 5350:5632 / 5351:5936）
 * 1~N 个等宽浅色块按钮横排：高 34、圆角 8、底 primary-5 15%、文字 12 Medium 主色；块间距 12；
 * 图标二选一：不传 icon → 文字后 12 右箭头（5350:5632）；传 icon → 文字左侧 12 图标、gap 4、无箭头（5351:5936，plus / import / export）。
 * 可选底部提示 12/18 灰（* 开头的说明）。
 * 用法：<MActionRow :actions="[{key:'t1',text:'T+1日签约'}]" hint="..." @click="k => ..." />
 */
export interface MAction {
  key: string;
  text: string;
  icon?: 'plus' | 'import' | 'export';
  disabled?: boolean;
}
// 12×12 图标路径：plus / import 取自 Figma（Arco icon-plus / icon-import）；export 为 import 的水平镜像箭头
const ICONS = {
  plus: 'M5.5 5.5V1.25H6.5V5.5H10.75V6.5H6.5V10.75H5.5V6.5H1.25V5.5H5.5Z',
  import:
    'M1.25 1.25L7.75 1.25V2.25L2.25 2.25L2.25 9.75L7.75 9.75V10.75L1.25 10.75L1.25 1.25ZM5.9213 6.5L7.33578 7.91448L6.62868 8.62159L4.00736 6.00026L6.62868 3.37894L7.33579 4.08605L5.92184 5.5L10.75 5.5V6.5L5.9213 6.5Z',
  export:
    'M1.25 1.25L7.75 1.25V2.25L2.25 2.25L2.25 9.75L7.75 9.75V10.75L1.25 10.75L1.25 1.25ZM8.8287 6.5L7.41422 7.91448L8.12132 8.62159L10.74264 6.00026L8.12132 3.37894L7.41421 4.08605L8.82816 5.5L4 5.5V6.5L8.8287 6.5Z',
} as const;
withDefaults(defineProps<{ actions: MAction[]; hint?: string }>(), { hint: '' });
defineEmits<{ click: [key: string] }>();
</script>
<template>
  <div class="m-action-row">
    <div class="m-action-row__btns">
      <button
        v-for="a in actions"
        :key="a.key"
        type="button"
        class="m-action-row__btn"
        :disabled="a.disabled"
        @click="$emit('click', a.key)"
      >
        <svg v-if="a.icon" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path :d="ICONS[a.icon]" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" />
        </svg>
        <span>{{ a.text }}</span>
        <svg v-if="!a.icon" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path
            d="M3.92 9.82a.7.7 0 0 1-.07-.93l.07-.08L6.82 6 3.92 3.03a.7.7 0 0 1-.07-.77l.07-.08a.64.64 0 0 1 .76-.07l.08.07 3.32 3.4a.7.7 0 0 1 .07.77l-.07.08-3.32 3.4a.64.64 0 0 1-.84 0Z"
            fill="currentColor"
          />
        </svg>
      </button>
    </div>
    <p v-if="hint" class="m-action-row__hint">{{ hint }}</p>
  </div>
</template>
<style scoped>
.m-action-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.m-action-row__btns {
  display: flex;
  gap: 12px;
}
.m-action-row__btn {
  flex: 1 0 0;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 34px;
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: var(--m-primary-alpha-15);
  color: var(--m-primary);
  font: inherit;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  font-weight: var(--m-weight-medium);
  white-space: nowrap;
}
.m-action-row__btn:active {
  opacity: 0.7;
}
.m-action-row__btn:disabled {
  opacity: 0.4;
}
.m-action-row__hint {
  margin: 0;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
