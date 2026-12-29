<script setup lang="ts">
/**
 * PageCard —— 与 BoardShell 一致的页面外框
 * 页签（首页图标 + primary-6 激活）+ 整页单张大白卡（标题区折叠钮 + 分区）。
 * 插槽：#filter 筛选面板、#kpi 看板总览内容、默认插槽为列表区。
 */
import { ref } from 'vue';
import { IconHome, IconDoubleUp, IconDoubleDown, IconLeft } from '@arco-iconbox/vue-pangea-mobile';

defineProps<{
  title: string;
  tabTitle?: string;
  kpiTitle?: string;
  /** 表单页：标题左侧显示返回箭头，标题栏上下 12px 内边距 + 下方通栏分隔线 */
  showBack?: boolean;
}>();
const emit = defineEmits<{ (e: 'back'): void }>();
const filterCollapsed = ref(false);
</script>

<template>
  <div class="pg-sqb pg-pager-fill">
    <div class="pg-sqb__tabs">
      <a-tag checked checkable size="medium" class="tab-item tab-active">
        <template #icon><IconHome /></template>
        {{ tabTitle || title }}
      </a-tag>
    </div>
    <a-card class="pg-sqb__card" :class="{ 'pg-sqb__card--form': showBack }" :bordered="false">
      <div class="pg-sqb__head" :class="{ 'pg-sqb__head--form': showBack }">
        <button v-if="showBack" class="pg-sqb__back" type="button" aria-label="返回" @click="emit('back')"><IconLeft /></button>
        <span class="pg-sqb__head-title">{{ title }}</span>
        <slot name="actions" />
        <a-button v-if="$slots.filter" class="pg-sqb__collapse-btn" @click="filterCollapsed = !filterCollapsed">
          <template #icon><component :is="filterCollapsed ? IconDoubleDown : IconDoubleUp" /></template>
        </a-button>
      </div>
      <!-- 表单页（showBack）：标题栏锁顶，下方内容区单独上下滚动；列表页该层不产生盒子 -->
      <div class="pg-sqb__body" :class="{ 'pg-sqb__body--form': showBack }">
      <div v-if="$slots.filter" class="pg-sqb__section">
        <div v-show="!filterCollapsed">
          <slot name="filter" />
        </div>
      </div>
      <div v-if="$slots.kpi" class="pg-sqb__section">
        <div class="pg-sqb__section-title">{{ kpiTitle || '看板总览' }}</div>
        <slot name="kpi" />
      </div>
      <div class="pg-sqb__section">
        <slot />
      </div>
      </div>
    </a-card>
    <slot name="extra" />
  </div>
</template>

<style scoped>
.pg-sqb {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  overflow: hidden;
}
.pg-sqb__tabs {
  display: flex;
  align-items: center;
  margin-bottom: -4px;
  flex-shrink: 0;
}
.pg-sqb__tabs :deep(.tab-item) {
  cursor: default;
}
.pg-sqb__tabs :deep(.tab-active) {
  background-color: var(--color-primary-light-1);
  color: rgb(var(--primary-6));
  font-weight: 500;
}
.pg-sqb__tabs :deep(.tab-active .arco-tag-icon),
.pg-sqb__tabs :deep(.tab-active .arco-icon) {
  color: rgb(var(--primary-6));
}
.pg-sqb__card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-radius: var(--border-radius-large);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}
.pg-sqb__card :deep(.arco-card-body) {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}
.pg-sqb__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
/* 表单页：卡片本身不滚动；标题栏固定（flex: none），内容区 .pg-sqb__body--form 独立滚动 */
.pg-sqb__card--form :deep(.arco-card-body) {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}
.pg-sqb__head--form {
  /* 表单页标题栏：高 56（上下各 12px + 32px 内容），下方 1px 通栏分隔线 */
  flex: none;
  margin: 0;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
}
.pg-sqb__body {
  display: contents;
}
.pg-sqb__body--form {
  display: block;
  flex: 1;
  min-height: 0;
  padding: 16px;
  overflow-y: auto;
}
/* 返回箭头：无底色无边框，悬停 fill-2 圆角底 */
.pg-sqb__back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: var(--border-radius-medium);
  background: none;
  font-size: 16px;
  color: var(--color-text-2);
  cursor: pointer;
}
.pg-sqb__back:hover {
  background: var(--color-fill-2);
}
.pg-sqb__head-title {
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
  margin-right: auto;
}
.pg-sqb__collapse-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  color: var(--color-text-2);
}
.pg-sqb__section + .pg-sqb__section {
  margin-top: 20px;
}
.pg-sqb__section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-1);
}
</style>
