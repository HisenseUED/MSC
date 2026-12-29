<script setup lang="ts">
/**
 * 快捷入口（金刚区）· 业务稿 5369:9440（结构同 5358:8386，fileKey S8QYNfrcCBwMcjiuhUlJZT）
 * 白卡圆角 12，padding 12（右侧 0），各项 flex:1 等分无间距，超出横向滚动；
 * 图标：40 圆形浅色底 + 居中 20 Arco 线性图标（同色系深色），见 assets/icons/entry-*.svg；
 * 每项：40×40 圆形浅色底图标 + 12/18 text-1 名称（居中，最少 48 宽），图标与文字间距 6。
 * 项数少（≤5）时等分整行；多于一屏时按 48 宽排列并横向滚动。
 */
export interface QuickEntryItem {
  key: string;
  name: string;
  /** 40×40 图标资源（assets/icons/entry-*.svg） */
  icon: string;
}
defineProps<{ items: QuickEntryItem[] }>();
const emit = defineEmits<{ select: [item: QuickEntryItem] }>();
</script>
<template>
  <div class="m-quick">
    <button v-for="it in items" :key="it.key" type="button" class="m-quick__item" @click="emit('select', it)">
      <img :src="it.icon" alt="" width="40" height="40" />
      <span class="m-quick__name">{{ it.name }}</span>
    </button>
  </div>
</template>
<style scoped>
.m-quick {
  /* 页面主体是 flex 列：overflow-x 会让 min-height 变 0 被压扁，这里禁止收缩 */
  flex: none;
  display: flex;
  padding: 12px 0 12px 12px;
  overflow-x: auto;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
  scrollbar-width: none;
}
.m-quick::-webkit-scrollbar {
  display: none;
}
.m-quick__item {
  display: flex;
  flex: 1 0 48px;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
}
.m-quick__name {
  min-width: 48px;
  word-break: keep-all;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-1);
  text-align: center;
}
</style>
