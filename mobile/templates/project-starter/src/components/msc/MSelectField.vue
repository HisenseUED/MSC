<script setup lang="ts">
/**
 * 选择字段：van-field（只读 + 箭头）点击后从底部弹出单选滚轮弹窗（MPickerSheet，融合稿 1193:84733）。
 * 移动端不用下拉框，单选一律走底部弹层。
 */
import { computed, ref } from 'vue';
import MPickerSheet from './MPickerSheet.vue';
interface Option {
  text: string;
  value: string;
  disabled?: boolean;
}
const props = withDefaults(
  defineProps<{
    label: string;
    options: Option[];
    /** 弹窗标题，默认「请选择」 */
    title?: string;
    /** 选项很多时开启：弹窗顶部出现搜索框 */
    searchable?: boolean;
    searchPlaceholder?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    name?: string;
    rules?: { required?: boolean; message?: string; validator?: (v: string) => boolean | string }[];
  }>(),
  { title: '请选择', searchable: false, searchPlaceholder: undefined, placeholder: '请选择', required: false, disabled: false, name: undefined, rules: undefined },
);
const model = defineModel<string>({ default: '' });
const show = ref(false);
const displayText = computed(() => props.options.find((o) => o.value === model.value)?.text ?? '');
const open = () => {
  if (!props.disabled) show.value = true;
};
</script>
<template>
  <van-field
    :model-value="displayText"
    :label="label"
    :name="name"
    :placeholder="placeholder"
    :required="required"
    :disabled="disabled"
    :rules="rules"
    readonly
    :is-link="!disabled"
    @click="open"
  />
  <MPickerSheet
    v-model:show="show"
    v-model="model"
    :title="title"
    :options="options"
    :searchable="searchable"
    :search-placeholder="searchPlaceholder"
  />
</template>
