<script setup lang="ts">
/**
 * 富内容对话框 · 信天翁对话框规范（72:1595）
 * 纯文字确认用 utils/feedback 的 confirm / alert；需要状态图标、提示框、列表、链接、二维码时用本组件。
 *
 * 结构：[状态图标 48] → 标题 16/22 Medium → 内容插槽（14/20 居中）→ 胶囊按钮（左描边 / 右主色，高 40，间距 16）
 * 内容插槽可用的辅助类：
 *   .m-dialog__link   主色 14/20 文字链接
 *   .m-dialog__warn   浅橙底提示框（12/18 warning 色）
 *   .m-dialog__list   红色要点列表（14/20 danger 色，左对齐）
 *   .m-dialog__left   正文左对齐（协议、长文本）
 */
const props = withDefaults(
  defineProps<{
    title?: string;
    status?: 'success' | 'error';
    confirmText?: string;
    cancelText?: string;
    showCancel?: boolean;
    danger?: boolean;
    /** 确认时的异步动作，返回 false 则不关闭 */
    beforeConfirm?: () => boolean | Promise<boolean>;
  }>(),
  { title: undefined, status: undefined, confirmText: '确认', cancelText: '取消', showCancel: true, danger: false, beforeConfirm: undefined },
);

const show = defineModel<boolean>('show', { default: false });
const emit = defineEmits<{ confirm: []; cancel: [] }>();

const onBeforeClose = (action: string) => (action === 'confirm' && props.beforeConfirm ? props.beforeConfirm() : true);
</script>

<template>
  <van-dialog
    v-model:show="show"
    theme="round-button"
    class-name="m-dialog"
    :show-cancel-button="showCancel"
    :confirm-button-text="confirmText"
    :cancel-button-text="cancelText"
    :confirm-button-color="danger ? 'var(--m-danger)' : undefined"
    :before-close="onBeforeClose"
    @confirm="emit('confirm')"
    @cancel="emit('cancel')"
  >
    <div class="m-dialog__inner" :class="{ 'm-dialog__inner--status': status }">
      <van-icon
        v-if="status"
        class="m-dialog__status"
        :name="status === 'success' ? 'checked' : 'warning'"
        size="48"
        :color="status === 'success' ? 'var(--m-primary)' : 'var(--m-danger)'"
      />
      <p v-if="title" class="m-dialog__title">{{ title }}</p>
      <div v-if="$slots.default" class="m-dialog__content"><slot /></div>
    </div>
  </van-dialog>
</template>

<style>
/* teleport 到 body，样式必须非 scoped */
.m-dialog__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px 24px 24px;
  text-align: center;
}

.m-dialog__inner--status {
  gap: 0;
  padding-top: 32px;
}

.m-dialog__status {
  margin-bottom: 16px;
}

.m-dialog__inner--status .m-dialog__content {
  margin-top: 8px;
}

.m-dialog__title {
  font-size: 16px;
  line-height: 22px;
  font-weight: 500;
  color: var(--m-text-1);
}

.m-dialog__content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-height: 50vh;
  overflow-y: auto;
  font-size: 14px;
  line-height: 20px;
  color: var(--m-text-1);
}

.m-dialog__link {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: var(--m-primary);
}

.m-dialog__warn {
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--m-warning-light);
  font-size: 12px;
  line-height: 18px;
  color: var(--m-warning);
}

.m-dialog__list {
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--m-danger);
  text-align: left;
}

.m-dialog__left {
  text-align: left;
}
</style>
