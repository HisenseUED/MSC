<script setup lang="ts">
/** 状态标签：文字 + 语义色（进行中蓝 / 已完成绿 / 关闭类灰；已确认待上线、已修改待确认为橙，延期待确认、已驳回为红） */
import { computed } from 'vue';
import { t } from '@/i18n';
import { statusColor } from '@/utils/statusTag';

const props = defineProps<{ label: string }>();

/** 需要特别提醒的状态单独指定颜色，其余走 statusColor 的语义映射 */
const COLOR_OVERRIDE: Record<string, string> = {
  已确认待上线: 'orange',
  已修改待确认: 'orange',
  延期待确认: 'red',
  已驳回: 'red',
};
const color = computed(() => COLOR_OVERRIDE[props.label] ?? statusColor(props.label));
</script>

<template>
  <a-tag :color="color">{{ t(props.label) }}</a-tag>
</template>
