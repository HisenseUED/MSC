<script setup lang="ts">
/** 状态点 + 文字（颜色 + 文字双通道，见 design.md 2.3），统一映射业务状态 → a-badge status */
import { computed } from 'vue';

type Kind = 'state' | 'clean' | 'ship' | 'callback' | 'dn' | 'exc' | 'result';
type BadgeStatus = 'success' | 'processing' | 'warning' | 'danger' | 'normal';

const props = defineProps<{ kind: Kind; value: string }>();

const MAP: Record<Kind, Record<string, BadgeStatus>> = {
  state: { 待审核: 'warning', 待决策: 'processing', 执行中: 'processing', 撤回售后失败: 'danger', 已拒绝: 'normal', 已关闭: 'normal', 已完成: 'success', 已撤回: 'normal' },
  clean: { 清洗中: 'processing', 清洗成功: 'success', 清洗失败: 'danger' },
  ship: { 未发货: 'normal', 部分发货: 'warning', 全部发货: 'success', 状态未知: 'normal', 包含发货异常: 'danger' },
  callback: { 待回传: 'warning', 回传成功: 'success', 回传失败: 'danger', 无需回传: 'normal' },
  dn: { 已出库: 'success', 待出库: 'warning', 已拒收: 'danger', 运输中: 'processing', 已签收: 'success', 物流异常: 'danger', 已映射: 'success', 未映射: 'danger' },
  exc: { 待处理: 'warning', 补偿中: 'processing', 结果待确认: 'processing', 已恢复: 'success', 无需处理: 'normal' },
  result: { 成功: 'success', 失败: 'danger', 处理中: 'processing' },
};
const status = computed<BadgeStatus>(() => MAP[props.kind][props.value] ?? 'normal');
</script>

<template>
  <a-badge :status="status" :text="value" />
</template>
