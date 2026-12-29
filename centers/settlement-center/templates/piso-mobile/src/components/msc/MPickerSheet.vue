<script setup lang="ts">
/**
 * 底部弹窗 · 单选（滚轮）· 融合项目设计稿 1193:84733「底部弹窗_筛选_网格」（外壳与滚轮样式见 MWheelSheet）
 * 单列滚轮，选项居中一行一个（14/20，选中 16/22 Medium 灰底圆角 8）；触屏滑动，桌面鼠标拖拽 / 滚轮。
 * 选项文案较长（客户名、组织名）也可用。选项很多（如客户名称）时开启 searchable：标题栏下方出现搜索框，按文字实时过滤。v-model：选中项的 value；v-model:show 控制显隐。
 */
import { computed, ref, watch } from 'vue';
import MSearch from './MSearch.vue';
import MWheelSheet from './MWheelSheet.vue';

export interface PickerSheetOption {
  text: string;
  value: string;
  disabled?: boolean;
}
const props = withDefaults(
  defineProps<{ title?: string; options: PickerSheetOption[]; searchable?: boolean; searchPlaceholder?: string }>(),
  { title: '请选择', searchable: false, searchPlaceholder: '请输入关键字搜索' },
);
const show = defineModel<boolean>('show', { default: false });
const model = defineModel<string>({ default: '' });
const emit = defineEmits<{ confirm: [value: string] }>();

const picked = ref<string[]>([]);
const keyword = ref('');
// 搜索：按文字包含（忽略大小写）实时过滤
const shown = computed(() => {
  const k = keyword.value.trim().toLowerCase();
  return k ? props.options.filter((o) => o.text.toLowerCase().includes(k)) : props.options;
});
const firstEnabled = () => shown.value.find((o) => !o.disabled)?.value;
watch(show, (v) => {
  if (!v) return;
  keyword.value = '';
  const cur = props.options.find((o) => o.value === model.value && !o.disabled)?.value ?? firstEnabled();
  picked.value = cur ? [cur] : [];
});
// 过滤结果变化后，已选项不在结果里就落到第一个可选项
watch(shown, (list) => {
  if (list.some((o) => o.value === picked.value[0])) return;
  const first = list.find((o) => !o.disabled)?.value;
  picked.value = first ? [first] : [];
});

// 滚轮：前进 / 后退一个可选项
const onWheel = (_idx: number, step: 1 | -1) => {
  const list = shown.value.filter((o) => !o.disabled);
  const i = list.findIndex((o) => o.value === picked.value[0]);
  const next = list[i + step];
  if (next) picked.value = [next.value];
};

const onConfirm = () => {
  const value = picked.value[0] ?? '';
  // 搜索无结果时保持弹窗打开，不写回
  if (!value && keyword.value.trim()) return;
  if (value) {
    model.value = value;
    emit('confirm', value);
  }
  show.value = false;
};
</script>
<template>
  <MWheelSheet v-model:show="show" :title="title" @confirm="onConfirm" @wheel="onWheel">
    <template v-if="searchable" #top>
      <MSearch v-model="keyword" bar :placeholder="searchPlaceholder" />
    </template>
    <p v-if="!shown.length" class="m-wheelsheet__empty">没有匹配的结果</p>
    <van-picker v-else v-model="picked" :show-toolbar="false" :columns="shown" :visible-option-num="5" :option-height="46" />
  </MWheelSheet>
</template>
