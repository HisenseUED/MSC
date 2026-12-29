<script setup lang="ts">
/**
 * 意见反馈记录表（详情页最下方）：每次提交意见反馈 / 修改反馈 / 资料补充 / 驳回，就在这里追加一行。
 * 意见反馈与修改反馈共用同一轮次序号（意见反馈 1 ↔ 修改反馈 1）；记录不可编辑、不可删除，按提交先后排列。
 */
import { computed } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconFile } from '@arco-design/web-vue/es/icon';
import { isEn, t } from '@/i18n';
import type { Feedback } from '@/data/mock';

const props = defineProps<{ list: Feedback[] }>();

/** 「驳回」「补充资料」同时是按钮文案，作为记录类型时英文不同（Rejection / Additional Materials），单独取词 */
const typeLabel = (type: string) => (isEn() && (type === '驳回' || type === '补充资料') ? t(`${type}（意见记录）`) : t(type));

const rows = computed(() => {
  let seq = 0;
  return props.list.map((x, i) => {
    let no = '';
    if (x.type === '意见反馈') {
      seq = x.round || seq + 1;
      no = ` ${seq}`;
    } else if (x.type === '修改反馈') {
      no = ` ${seq || 1}`;
    }
    return { ...x, key: String(i), title: `${typeLabel(x.type)}${no}` };
  });
});

// 列宽合计约 670px，内容列吃剩余宽度；修改后链接并进内容列（只有「修改反馈」才有），避免主区域 ~890px 时横向滚动
const columns = computed(() => [
  { title: t('类型'), slotName: 'type', width: 150 },
  { title: t('提交人'), slotName: 'role', width: 180 },
  { title: t('内容'), slotName: 'text' },
  { title: t('附件'), slotName: 'files', width: 170 },
  { title: t('提交时间'), dataIndex: 'time', width: 170 },
]);
</script>

<template>
  <a-table
    class="fbt pg-round-table"
    :columns="columns"
    :data="rows"
    row-key="key"
    :pagination="false"
    :bordered="{ wrapper: true, cell: false }"
    :scroll="{ x: 760 }"
  >
    <template #type="{ record }">
      <span class="fbt__type">{{ record.title }}</span>
    </template>
    <template #role="{ record }">{{ t(record.role) }}</template>
    <template #text="{ record }">
      <div class="fbt__text">{{ t(record.text) }}</div>
      <div v-if="record.url" class="fbt__url">
        {{ t('修改后链接：') }}<a-link :href="record.url" target="_blank" rel="noopener">{{ record.url }}</a-link>
      </div>
    </template>
    <template #files="{ record }">
      <template v-if="record.attachments && record.attachments.length">
        <div v-for="(a, i) in record.attachments" :key="i" class="fbt__file">
          <IconFile />
          <a-link @click="Message.info(t('下载：原型演示'))">{{ t(a.name) }}</a-link>
        </div>
      </template>
      <template v-else>—</template>
    </template>
    <template #empty><a-empty :description="t('暂无意见反馈与修改记录')" /></template>
  </a-table>
</template>

<style scoped>
.fbt__type {
  font-weight: 500;
  color: var(--color-text-1);
}
.fbt__text {
  white-space: pre-wrap;
  word-break: break-word;
}
.fbt__url {
  margin-top: 4px;
  font-size: 12px;
  color: var(--color-text-3);
  word-break: break-all;
}
.fbt__file {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
</style>
