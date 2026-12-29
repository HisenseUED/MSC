<script setup lang="ts">
/**
 * 滚轮类底部弹窗外壳 · 融合项目设计稿 2858:44519（日期）/ 1193:84733（单选）（fileKey fDUOekCZB3Iq6MEB69sTBH）
 * 白底顶部圆角 16；标题栏 46：居中标题 16/22 Medium + 右侧 22 灰圆关闭图标；间距 8；
 * 滚轮区左右 16、5 行 × 46 = 230，选中行 fill-2 #F2F3F5 圆角 8 + 16 Medium，其余 14 Regular 渐淡；
 * 底部 CTA「确定」44 高胶囊（pt16 / px16 / pb4 + 安全区）；遮罩 rgba(0,0,0,.6)。
 * 具名插槽 top：标题栏下方的搜索框（MSearch bar，白底 44 高，内 32 高灰胶囊）。
 * 默认插槽放 van-picker / van-date-picker（需 :show-toolbar="false" :visible-option-num="5" :option-height="46"）。
 * 交互：触屏滑动；桌面预览补鼠标拖拽，滚轮时 emit('wheel', 列序号, ±1) 由使用方前进 / 后退一格。
 */
import { onBeforeUnmount, ref } from 'vue';
import closeIcon from '@/assets/icons/popup-close.svg';

defineProps<{ title?: string }>();
const show = defineModel<boolean>('show', { default: false });
const emit = defineEmits<{ confirm: []; wheel: [column: number, step: 1 | -1] }>();

// ---- 桌面预览：Vant picker 只响应触摸事件，这里把鼠标拖拽转成触摸事件 ----
const bodyRef = ref<HTMLElement | null>(null);
let dragCol: HTMLElement | null = null;
const fire = (type: 'touchstart' | 'touchmove' | 'touchend', el: HTMLElement, e: MouseEvent) => {
  const ev = new Event(type, { bubbles: true, cancelable: true });
  const t = { identifier: 0, target: el, clientX: e.clientX, clientY: e.clientY, pageX: e.pageX, pageY: e.pageY };
  Object.defineProperty(ev, 'touches', { value: type === 'touchend' ? [] : [t] });
  Object.defineProperty(ev, 'changedTouches', { value: [t] });
  el.dispatchEvent(ev);
};
const onMouseMove = (e: MouseEvent) => dragCol && fire('touchmove', dragCol, e);
const onMouseUp = (e: MouseEvent) => {
  if (dragCol) fire('touchend', dragCol, e);
  dragCol = null;
  window.removeEventListener('mousemove', onMouseMove);
  window.removeEventListener('mouseup', onMouseUp);
};
const onMouseDown = (e: MouseEvent) => {
  const col = (e.target as HTMLElement).closest<HTMLElement>('.van-picker-column');
  if (!col) return;
  dragCol = col;
  fire('touchstart', col, e);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
};
onBeforeUnmount(() => onMouseUp(new MouseEvent('mouseup')));

// 滚轮：光标所在列前进 / 后退一格（节流 90ms）
let wheelAt = 0;
const onWheel = (e: WheelEvent) => {
  const now = Date.now();
  if (now - wheelAt < 90) return;
  wheelAt = now;
  const cols = Array.from(bodyRef.value?.querySelectorAll('.van-picker-column') ?? []);
  const idx = cols.findIndex((c) => c.contains(e.target as Node));
  if (idx >= 0) emit('wheel', idx, e.deltaY > 0 ? 1 : -1);
};
</script>
<template>
  <!-- 不 teleport 到 body：留在 MobileShell 内，桌面预览时弹层宽度跟随 375 外壳 -->
  <van-popup v-model:show="show" position="bottom" round class="m-wheelsheet">
    <div class="m-wheelsheet__bar">
      <p class="m-wheelsheet__title">{{ title }}</p>
      <button type="button" class="m-wheelsheet__close" aria-label="关闭" @click="show = false">
        <img :src="closeIcon" alt="" width="22" height="22" />
      </button>
    </div>
    <div v-if="$slots.top" class="m-wheelsheet__top"><slot name="top" /></div>
    <div ref="bodyRef" class="m-wheelsheet__body" @mousedown="onMouseDown" @wheel.prevent="onWheel">
      <slot />
    </div>
    <div class="m-wheelsheet__cta">
      <van-button type="primary" block round @click="emit('confirm')">确定</van-button>
    </div>
  </van-popup>
</template>
<style>
/* 非 scoped：Vant picker 内部结构 */
.m-wheelsheet .van-picker {
  --van-picker-option-font-size: 14px;
  --van-picker-option-text-color: var(--m-text-1);
  --van-picker-mask-color: linear-gradient(180deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.3)),
    linear-gradient(0deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.3));
  background: transparent;
}
/* 选中行：fill-2 圆角底，multiply 让文字压在底色上不被盖住；左右铺满 343 */
.m-wheelsheet .van-picker__frame {
  left: 0;
  right: 0;
  background: var(--m-bg-page);
  border-radius: 8px;
  mix-blend-mode: multiply;
}
.m-wheelsheet .van-picker__frame::after {
  display: none;
}
.m-wheelsheet .van-picker-column__item {
  font-size: 14px;
  line-height: 20px;
  white-space: nowrap;
}
.m-wheelsheet .van-picker-column__item--selected {
  font-size: 16px;
  line-height: 22px;
  font-weight: 500;
}
/* 搜索无结果（内容由使用方的插槽渲染，scoped 够不到，放在全局块） */
.m-wheelsheet__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 230px;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-text-3);
}
</style>
<style scoped>
.m-wheelsheet {
  overflow: hidden;
  background: var(--m-bg-card);
}
.m-wheelsheet__bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 46px;
  margin-bottom: 8px;
}
.m-wheelsheet__title {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.m-wheelsheet__close {
  position: absolute;
  top: 12px;
  right: 16px;
  display: flex;
  padding: 0;
  border: 0;
  background: none;
}
.m-wheelsheet__top {
  margin: -8px 0 4px;
}
/* 搜索条自带 px16，这里不再叠加 */
.m-wheelsheet__top :deep(.m-search--bar) {
  padding-top: 6px;
  padding-bottom: 6px;
}
.m-wheelsheet__body {
  padding: 0 16px;
}
.m-wheelsheet__cta {
  padding: 16px 16px calc(4px + env(safe-area-inset-bottom));
}
.m-wheelsheet__cta :deep(.van-button) {
  height: 44px;
  font-size: 16px;
}
</style>
