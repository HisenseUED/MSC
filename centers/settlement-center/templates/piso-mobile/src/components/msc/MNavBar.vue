<script setup lang="ts">
/**
 * 导航栏 · Figma navbar-titie（2537:10952）
 * 标题栏 44 高（状态栏由系统绘制，H5 用 safe-area 顶出空间），返回图标 28，标题 18/26 Medium 居中。
 */
import { useRouter } from 'vue-router';
import backIcon from '@/assets/icons/nav-back.svg';
import MStatusBar from './MStatusBar.vue';

const props = withDefaults(
  defineProps<{
    title: string;
    showBack?: boolean;
    /** 返回目标；不传时走 history.back，无历史则回首页 */
    backTo?: string;
    /** 绘制状态栏（桌面预览 / 还原设计稿）；false 则用 safe-area 占位（真机系统状态栏） */
    drawStatusBar?: boolean;
    statusTime?: string;
  }>(),
  { showBack: true, backTo: undefined, drawStatusBar: true, statusTime: '9:41' },
);

const emit = defineEmits<{ back: [] }>();
const router = useRouter();

const onBack = () => {
  emit('back');
  if (props.backTo) {
    router.replace(props.backTo);
  } else if (window.history.state?.back) {
    router.back();
  } else {
    router.replace('/');
  }
};
</script>

<template>
  <header class="m-navbar" :class="{ 'm-navbar--safe': !drawStatusBar }">
    <MStatusBar v-if="drawStatusBar" :time="statusTime" />
    <div class="m-navbar__bar">
      <button v-if="showBack" type="button" class="m-navbar__back" aria-label="返回" @click="onBack">
        <img :src="backIcon" alt="" width="28" height="28" />
      </button>
      <h1 class="m-navbar__title">{{ title }}</h1>
      <div class="m-navbar__right">
        <slot name="right" />
      </div>
    </div>
  </header>
</template>

<style scoped>
.m-navbar {
  flex: none;
  background: var(--m-bg-card);
}

/* 不绘制状态栏时，用系统安全区占位（真机） */
.m-navbar--safe {
  padding-top: env(safe-area-inset-top);
}

.m-navbar__bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--m-navbar-height);
}

.m-navbar__back {
  position: absolute;
  left: 8px;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--m-touch-min);
  height: var(--m-touch-min);
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.m-navbar__title {
  max-width: 60%;
  overflow: hidden;
  font-size: var(--m-font-18);
  line-height: var(--m-lh-18);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.m-navbar__right {
  position: absolute;
  right: 12px;
  top: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 100%;
}
</style>
