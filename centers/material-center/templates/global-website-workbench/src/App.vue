<script setup lang="ts">
// 应用根组件：挂载路由出口，并让 Arco 组件（分页「共 N 条 / 前往」、空状态、日期面板等）跟随语言切换。
// 页面骨架（页头 / 侧边栏 / 内容区）见 src/layouts/AppShell.vue。
import { computed } from 'vue';
import enUS from '@arco-design/web-vue/es/locale/lang/en-us';
import zhCN from '@arco-design/web-vue/es/locale/lang/zh-cn';
import { locale } from '@/i18n';

const arcoLocale = computed(() => (locale.value === 'en' ? enUS : zhCN));
</script>

<template>
  <a-config-provider :locale="arcoLocale">
    <router-view />
  </a-config-provider>
</template>
