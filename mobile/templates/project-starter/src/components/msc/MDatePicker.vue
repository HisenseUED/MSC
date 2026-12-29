<script setup lang="ts">
/**
 * 底部弹窗 · 单选时间（日）· 融合项目设计稿 2858:44519（外壳与滚轮样式见 MWheelSheet）
 * 年 / 月 / 日三列；触屏滑动，桌面鼠标拖拽 / 滚轮（每次一格，越界忽略）。
 * v-model：选中的日期 'YYYY-MM-DD'；v-model:show 控制显隐。
 */
import { ref, watch } from 'vue';
import type { PickerOption } from 'vant';
import MWheelSheet from './MWheelSheet.vue';

const props = withDefaults(
  defineProps<{
    title?: string;
    minDate?: Date;
    maxDate?: Date;
    /** 没有已选值时的默认日期 */
    defaultDate?: string;
  }>(),
  { title: '选择日期', minDate: () => new Date(2020, 0, 1), maxDate: () => new Date(2035, 11, 31), defaultDate: undefined },
);
const show = defineModel<boolean>('show', { default: false });
const model = defineModel<string>({ default: '' });
const emit = defineEmits<{ confirm: [value: string] }>();

const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const picked = ref<string[]>([]);

watch(show, (v) => {
  if (!v) return;
  // 已选值早于可选范围（如已逾期的到期日）时回落到最早可选日
  let base = model.value || props.defaultDate || fmt(props.minDate);
  if (base < fmt(props.minDate)) base = fmt(props.minDate);
  if (base > fmt(props.maxDate)) base = fmt(props.maxDate);
  picked.value = base.split('-');
});

const formatter = (type: string, option: PickerOption) => {
  const unit = type === 'year' ? '年' : type === 'month' ? '月' : '日';
  return { ...option, text: `${option.text}${unit}` };
};

// 滚轮：年 ±1、月 ±1、日 ±1；月份 / 范围越界忽略，日按当月天数收敛
const onWheel = (idx: number, step: 1 | -1) => {
  if (picked.value.length < 3) return;
  const next = picked.value.map(Number);
  next[idx] += step;
  if (next[1] < 1 || next[1] > 12) return;
  next[2] = Math.min(next[2], new Date(next[0], next[1], 0).getDate());
  if (next[2] < 1) return;
  const value = `${next[0]}-${pad(next[1])}-${pad(next[2])}`;
  if (value < fmt(props.minDate) || value > fmt(props.maxDate)) return;
  picked.value = [String(next[0]), pad(next[1]), pad(next[2])];
};

const onConfirm = () => {
  const value = picked.value.join('-');
  model.value = value;
  emit('confirm', value);
  show.value = false;
};
</script>
<template>
  <MWheelSheet v-model:show="show" :title="title" @confirm="onConfirm" @wheel="onWheel">
    <van-date-picker
      v-model="picked"
      :show-toolbar="false"
      :min-date="minDate"
      :max-date="maxDate"
      :formatter="formatter"
      :visible-option-num="5"
      :option-height="46"
    />
  </MWheelSheet>
</template>
