<script setup lang="ts">
import { t } from '@/i18n';
/** 表单页页头：返回 + 标题 + 当前角色/说明 + 右侧操作（对应原型 formHead） */
import BackArrow from '@/components/BackArrow.vue';

defineProps<{
  title: string;
  roleText: string;
  hint?: string;
}>();
defineEmits<{ (e: 'back'): void }>();
</script>

<template>
  <header class="fph">
    <div class="fph__left">
      <BackArrow @click="$emit('back')" />
      <div>
        <h1 class="fph__title">{{ title }}</h1>
        <div class="fph__meta">
          <span>{{ t('当前角色：') }}<b>{{ roleText }}</b></span>
          <span v-if="hint">{{ hint }}</span>
        </div>
      </div>
    </div>
    <div class="fph__actions"><slot /></div>
  </header>
</template>

<style scoped>
.fph {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
  background: var(--color-bg-1);
}
.fph__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.fph__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  color: var(--color-text-1);
}
.fph__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 2px;
  font-size: 12px;
  color: var(--color-text-3);
}
.fph__meta b {
  font-weight: 500;
  color: var(--color-text-2);
}
.fph__actions {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}
</style>
