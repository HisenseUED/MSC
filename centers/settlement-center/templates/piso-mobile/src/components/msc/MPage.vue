<script setup lang="ts">
/**
 * 页面骨架：导航栏（固定）+ 内容区（滚动）+ 底部操作区（固定，可选）
 * 内容区 padding 8、区块间距 20 —— Figma body（2537:10953）
 */
import MNavBar from './MNavBar.vue';

withDefaults(
  defineProps<{
    title: string;
    showBack?: boolean;
    backTo?: string;
    /** 内容区是否使用默认 8px 边距与 20px 区块间距 */
    padded?: boolean;
    /** 绘制状态栏（桌面预览默认 true）；真机用系统状态栏时传 false */
    drawStatusBar?: boolean;
    statusTime?: string;
  }>(),
  { showBack: true, backTo: undefined, padded: true, drawStatusBar: true, statusTime: '9:41' },
);
</script>

<template>
  <div class="m-page">
    <MNavBar :title="title" :show-back="showBack" :back-to="backTo" :draw-status-bar="drawStatusBar" :status-time="statusTime">
      <template v-if="$slots.right" #right><slot name="right" /></template>
    </MNavBar>
    <slot name="sticky" />
    <main class="m-page__body" :class="{ 'm-page__body--padded': padded }">
      <slot />
    </main>
    <slot name="footer" />
  </div>
</template>

<style scoped>
.m-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.m-page__body {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.m-page__body--padded {
  display: flex;
  flex-direction: column;
  gap: var(--m-section-gap);
  padding: var(--m-page-gutter) var(--m-page-gutter) calc(var(--m-page-gutter) + 12px);
}
</style>
