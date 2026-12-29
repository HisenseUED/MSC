<script setup lang="ts">
/**
 * 筛选栏 · 信天翁筛选栏规范（AhOuZSKobKwRsFV09qdMDv 节点 53:3074）
 * 白底 44 高横向筛选条：多个下拉项（文字 + ▾，激活态主色 + ▲），右侧可选「筛选」按钮（主色图标，前置竖分隔）。
 * 基于 van-dropdown-menu（弹层行为、受控值都复用），样式由 vant-overrides.css 对齐规范。
 *
 * 用法：
 *   <MFilterBar>
 *     <van-dropdown-item v-model="a" :options="optsA" />
 *     <van-dropdown-item v-model="b" :options="optsB" />
 *     <template #action><MFilterButton :active="hasFilter" @click="openMore" /></template>
 *   </MFilterBar>
 * 下拉 + 综合筛选合并（营销云 5351:6668）：<MFilterBar align="start"> + #action 放 MFilterButton，
 *   下拉项左对齐 pl16、文字与箭头间距 2；右侧「筛选」px16，前置 1×16 #E5E6EB 竖分隔（垂直居中）。
 */
withDefaults(
  defineProps<{
    /** even：下拉项等分居中（默认）；start：下拉项左对齐、各自 pl16（营销云 5351:6668，配合右侧「筛选」） */
    align?: 'even' | 'start';
  }>(),
  { align: 'even' },
);
</script>

<template>
  <div class="m-filterbar" :class="`m-filterbar--${align}`">
    <van-dropdown-menu class="m-filterbar__menu">
      <slot />
    </van-dropdown-menu>
    <div v-if="$slots.action" class="m-filterbar__action">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
/* 本组件承载筛选栏的全部样式：栏、标题、箭头、下拉面板（最高高度 / 圆角 / 遮罩 / 选项 / 滚动条） */
.m-filterbar {
  --m-filter-panel-max: 428px; /* 下拉面板最高高度（融合稿 22090:149900） */
  display: flex;
  align-items: stretch;
  flex: none;
  height: 44px;
  background: var(--m-bg-card);
}
.m-filterbar__menu {
  flex: 1;
  min-width: 0;
}
.m-filterbar__action {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  padding: 0 16px;
}
/* 前置竖分隔：1×16 #E5E6EB 垂直居中（5351:6668） */
.m-filterbar__action::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 1px;
  height: 16px;
  background: var(--m-border);
  transform: translateY(-50%);
}
/* 左对齐变体：下拉项按内容宽度依次排列，每项 pl16 */
.m-filterbar.m-filterbar--start :deep(.van-dropdown-menu__bar) {
  justify-content: flex-start;
}
.m-filterbar.m-filterbar--start :deep(.van-dropdown-menu__item) {
  flex: none;
  justify-content: flex-start;
}
.m-filterbar.m-filterbar--start :deep(.van-dropdown-menu__title) {
  padding: 12px 0 12px 16px;
}

/* ---------- 栏与标题（53:3074 / 5345:6852） ---------- */
.m-filterbar :deep(.van-dropdown-menu__bar) {
  height: 44px;
  background: var(--m-bg-card);
  box-shadow: none;
}
.m-filterbar :deep(.van-dropdown-menu__title) {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  font-size: 14px;
  color: var(--m-text-1);
}
.m-filterbar :deep(.van-dropdown-menu__title .van-ellipsis) {
  max-width: none;
}
/* 箭头：设计稿 icon/选择 12×12 实心倒三角，颜色随文字 */
.m-filterbar :deep(.van-dropdown-menu__title::after) {
  content: '';
  position: static;
  flex: none;
  width: 12px;
  height: 12px;
  margin: 0 0 0 2px;
  border: 0;
  opacity: 1;
  transform: none;
  background: currentColor;
  -webkit-mask: url('../../assets/icons/filter-arrow.svg') center / 12px 12px no-repeat;
  mask: url('../../assets/icons/filter-arrow.svg') center / 12px 12px no-repeat;
}
/* 展开中 / 已选值（is-selected）：文字主色加粗 + 箭头主色（5351:5935）；展开时箭头翻转 */
.m-filterbar :deep(.van-dropdown-menu__title--active),
.m-filterbar :deep(.van-dropdown-menu__title.is-selected) {
  color: var(--m-primary);
  font-weight: var(--m-weight-medium);
}
.m-filterbar :deep(.van-dropdown-menu__title--down::after) {
  transform: rotate(180deg);
}

/* ---------- 下拉面板（22090:149900） ---------- */
/* 遮罩 60%；面板白底、底部圆角 16、最高 428，超出滚动 */
.m-filterbar :deep(.van-dropdown-item .van-overlay) {
  background: rgba(0, 0, 0, 0.6);
}
.m-filterbar :deep(.van-dropdown-item__content) {
  max-height: var(--m-filter-panel-max);
  overflow-y: auto;
  border-radius: 0 0 16px 16px;
  background: var(--m-bg-card);
}
/* 选项 14/20，px16 py12；当前项主色 Medium + 右侧 18 单选勾 */
.m-filterbar :deep(.van-dropdown-item__option) {
  align-items: flex-start;
  padding: 12px 16px;
  font-size: 14px;
  line-height: 20px;
  color: var(--m-text-1);
}
.m-filterbar :deep(.van-dropdown-item__option::after) {
  display: none;
}
.m-filterbar :deep(.van-dropdown-item__option .van-cell__title) {
  flex: 1 1 0;
  min-width: 0;
}
.m-filterbar :deep(.van-dropdown-item__option .van-cell__value) {
  display: flex;
  flex: none;
}
.m-filterbar :deep(.van-dropdown-item__option--active) {
  color: var(--m-primary);
  font-weight: var(--m-weight-medium);
}
.m-filterbar :deep(.van-dropdown-item__option--active .van-dropdown-item__icon) {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 1px;
  font-size: 0;
  color: transparent;
  background: url('../../assets/icons/radio-checked.svg') center / 18px 18px no-repeat;
}
.m-filterbar :deep(.van-dropdown-item__option--active .van-dropdown-item__icon::before) {
  display: none;
}

/* ---------- 滚动条：只有内容超出最高高度需要滚动时才出现，贴右侧 ---------- */
/* 全局默认隐藏滚动条（base.css），这里为下拉面板单独打开 */
.m-filterbar :deep(.van-dropdown-item__content),
.m-filterbar :deep(.m-fsi__list) {
  scrollbar-width: auto;
}
.m-filterbar :deep(.van-dropdown-item__content::-webkit-scrollbar),
.m-filterbar :deep(.m-fsi__list::-webkit-scrollbar) {
  display: block;
  width: 4px;
}
.m-filterbar :deep(.van-dropdown-item__content::-webkit-scrollbar-track),
.m-filterbar :deep(.m-fsi__list::-webkit-scrollbar-track) {
  background: transparent;
}
.m-filterbar :deep(.van-dropdown-item__content::-webkit-scrollbar-thumb),
.m-filterbar :deep(.m-fsi__list::-webkit-scrollbar-thumb) {
  border-radius: 2px;
  background: var(--m-text-4);
}
</style>
