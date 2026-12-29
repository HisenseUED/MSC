<script setup lang="ts">
import { t } from '@/i18n';
/** 轻量附件列表（反馈 / 预览里的附件）：文件名 + 大小 + 下载 */
import { Message } from '@arco-design/web-vue';
import { IconFile } from '@arco-design/web-vue/es/icon';
import type { Attachment } from '@/data/mock';

defineProps<{ list?: Attachment[]; empty?: string }>();
</script>

<template>
  <ul v-if="list && list.length" class="fl">
    <li v-for="(a, i) in list" :key="i" class="fl__item">
      <span class="fl__name">
        <IconFile />{{ t(a.name) }}
        <span v-if="a.size" class="fl__sub">({{ a.size }})</span>
      </span>
      <span v-if="a.time" class="fl__sub">{{ a.time }}</span>
      <a-link v-else @click="Message.info(t('下载：原型演示'))">{{ t('下载') }}</a-link>
    </li>
  </ul>
  <span v-else class="fl__sub">{{ empty ?? t('暂无附件') }}</span>
</template>

<style scoped>
.fl {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0;
  margin: 0;
  list-style: none;
}
.fl__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 8px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.fl__name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  word-break: break-all;
}
.fl__sub {
  font-size: 12px;
  color: var(--color-text-3);
}
</style>
