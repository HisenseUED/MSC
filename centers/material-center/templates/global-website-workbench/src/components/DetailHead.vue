<script setup lang="ts">
import { t } from '@/i18n';
/** 详情页页头：标题 + 状态 + 摘要字段 + 右侧动作（对应原型 detail-head） */
import BackArrow from '@/components/BackArrow.vue';

defineProps<{ title: string; meta: { k: string; v: string }[] }>();
defineEmits<{ (e: 'back'): void }>();
</script>

<template>
  <header class="dh">
    <div class="dh__lead">
      <BackArrow @click="$emit('back')" />
      <div class="dh__left">
        <div class="dh__title">
          <h1>{{ title }}</h1>
          <slot name="tag" />
        </div>
        <div class="dh__meta">
          <span v-for="m in meta" :key="m.k">{{ m.k }}：<b>{{ m.v }}</b></span>
        </div>
      </div>
    </div>
    <div class="dh__actions"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
.dh {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
}
.dh__lead {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.dh__left {
  min-width: 0;
}
.dh__title {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dh__title h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  color: var(--color-text-1);
}
.dh__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--color-text-3);
}
.dh__meta b {
  font-weight: 500;
  color: var(--color-text-2);
}
.dh__actions {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}
</style>
