<script setup lang="ts">
/**
 * 表单弹窗外壳（详情页的意见反馈 / 修改反馈 / 补充资料 / 驳回等动作统一用它）
 * - 宽度只用 520 / 720 两档（含附件上传用 720），标题左对齐，四角 8px（modal-class="pg-modal"）；
 * - 点「确定」先跑 beforeSubmit：返回 false 表示校验未通过，弹窗保持打开；返回 true 才关闭；
 * - 关闭即卸载内容，下次打开是干净的表单（取值由调用方在打开前重置）。
 */
const visible = defineModel<boolean>('visible', { required: true });
const props = withDefaults(
  defineProps<{
    title: string;
    okText: string;
    width?: 520 | 720;
    beforeSubmit: () => boolean | Promise<boolean>;
  }>(),
  { width: 720 },
);
const beforeOk = async () => (await props.beforeSubmit()) !== false;
</script>

<template>
  <a-modal
    v-model:visible="visible"
    :title="title"
    title-align="start"
    modal-class="pg-modal"
    :width="width"
    :ok-text="okText"
    :mask-closable="false"
    unmount-on-close
    :on-before-ok="beforeOk"
  >
    <slot />
  </a-modal>
</template>
