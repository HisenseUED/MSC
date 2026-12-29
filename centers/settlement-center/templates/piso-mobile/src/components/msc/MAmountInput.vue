<script setup lang="ts">
/**
 * 卡片内金额编辑行（铺借额度还款「本次还款」/ 现金退款「退款金额」等）
 * 顶部 1px 分割线、上 10；左 label（表单项样式 14 Medium），右侧金额框宽 140 右对齐：
 * fill-1 底、圆角 8、padding 6/12，¥ + 数字右对齐（Medium），占位 text-3；label 与金额框上下居中。
 * 校验错误用 error（右对齐显示在框下）。聚焦时 emit('focus')（如自动勾选该条）。
 */
withDefaults(defineProps<{ label: string; placeholder?: string; error?: string }>(), {
  placeholder: '请输入金额',
  error: '',
});
const model = defineModel<string>({ default: '' });
const emit = defineEmits<{ focus: [] }>();
</script>
<template>
  <van-field class="m-amount-input" :label="label" :error-message="error" error-message-align="right">
    <template #input>
      <label class="m-amount-input__box">
        <span class="m-amount-input__yen">¥</span>
        <input
          v-model="model"
          class="m-amount-input__control"
          type="number"
          inputmode="decimal"
          :placeholder="placeholder"
          @focus="emit('focus')"
        />
      </label>
    </template>
  </van-field>
</template>
<style scoped>
.m-amount-input {
  align-items: center;
  padding: 10px 0 0;
  border-top: 1px solid var(--m-border);
  background: transparent;
}
.m-amount-input::after {
  display: none;
}
.m-amount-input :deep(.van-cell__title) {
  align-self: center;
}
.m-amount-input :deep(.van-cell__value) {
  flex: none;
  width: 140px;
  margin-left: auto;
  text-align: right;
}
.m-amount-input__box {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  min-width: 0;
  padding: 6px 12px;
  border-radius: 8px;
  background: var(--m-fill-1);
}
.m-amount-input__yen {
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.m-amount-input__control {
  flex: 1;
  width: 0;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
  text-align: right;
  outline: none;
}
.m-amount-input__control::placeholder {
  font-weight: 400;
  color: var(--m-text-3);
}
</style>
