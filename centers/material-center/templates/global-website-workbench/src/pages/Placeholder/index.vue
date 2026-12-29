<script setup lang="ts">
import { t } from '@/i18n';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { PLACEHOLDERS } from '@/config/placeholders';

const route = useRoute();
const router = useRouter();
const def = computed(() => PLACEHOLDERS[String(route.params.key)] ?? { title: '功能建设中', text: '该功能为现有功能，本原型保持原样。' });
</script>

<template>
  <div class="ph">
    <div class="ph__head">{{ t(def.title) }}</div>
    <a-empty class="ph__empty">
      <!-- Arco 的空状态一旦有默认插槽就不再显示 description，所以主文案也放在插槽里 -->
      <div class="ph__text">{{ t(def.text) }}</div>
      <div class="ph__sub">{{ t('点击左侧「全球官网工作台」返回新增原型内容。') }}</div>
      <a-button type="primary" @click="router.push('/workbench')">{{ t('前往全球官网工作台') }}</a-button>
    </a-empty>
  </div>
</template>

<style scoped>
.ph__head {
  padding: 12px 16px;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 1px solid var(--color-border-2);
}
.ph__empty {
  padding: 120px 0;
}
.ph__text {
  margin-bottom: 4px;
  font-size: 14px;
  color: var(--color-text-2);
}
.ph__sub {
  margin-bottom: 16px;
  font-size: 12px;
  color: var(--color-text-3);
}
</style>
