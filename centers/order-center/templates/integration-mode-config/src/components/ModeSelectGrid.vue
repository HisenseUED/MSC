<script setup lang="ts">
/**
 * 集成模式单选卡片网格
 * ------------------------------------------------------------------
 * 开始/编辑配置、批量勾选配置、批量条件配置弹窗共用。仅可单选，
 * 点击已选中卡片可取消选中（对应「编辑配置里点掉已选模式 = 清空配置」）。
 */
import { IconCheck } from '@arco-iconbox/vue-pangea-mobile';
import { MODE_COLOR, SAP_LABEL, type IntegrationMode } from '@/mock/integration';

const props = defineProps<{
  modes: IntegrationMode[];
  modelValue?: string;
}>();
const emit = defineEmits<{ (e: 'update:modelValue', v: string | undefined): void }>();

function toggle(id: string) {
  emit('update:modelValue', props.modelValue === id ? undefined : id);
}
</script>

<template>
  <div class="mode-grid">
    <a-empty
      v-if="!modes.length"
      description="暂无可用集成模式，请先在集成模式管理中启用模式"
      class="mode-grid__empty"
    />
    <div
      v-for="m in modes"
      v-else
      :key="m.id"
      class="mode-card"
      :class="{ 'mode-card--active': modelValue === m.id }"
      role="button"
      tabindex="0"
      @click="toggle(m.id)"
      @keydown.enter="toggle(m.id)"
    >
      <span v-if="modelValue === m.id" class="mode-card__check"><IconCheck /></span>
      <div class="mode-card__head">
        <a-tag :color="MODE_COLOR[m.code] || 'arcoblue'" class="mode-card__badge">模式{{ m.code }}</a-tag>
        <span class="mode-card__name">{{ m.name }}</span>
      </div>
      <p class="mode-card__desc">{{ m.desc }}</p>
      <div class="mode-card__metrics">
        <div class="mode-card__metric"><span class="mode-card__k">TMS</span><span class="mode-card__v">{{ m.tms }}</span></div>
        <div class="mode-card__metric"><span class="mode-card__k">WMS</span><span class="mode-card__v">{{ m.wms }}</span></div>
        <div class="mode-card__metric"><span class="mode-card__k">TMS-WMS</span><span class="mode-card__v">{{ m.tmsWms }}</span></div>
        <div class="mode-card__metric"><span class="mode-card__k">WMS-SAP</span><span class="mode-card__v">{{ m.wmsSap }}</span></div>
      </div>
      <div class="mode-card__sap">
        SAP过账：出库 {{ SAP_LABEL[m.sapOutbound] }} / 签收 {{ SAP_LABEL[m.sapReceipt] }} / 退货 {{ SAP_LABEL[m.sapReturn] }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.mode-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
}
.mode-grid__empty {
  grid-column: 1 / -1;
  padding: 24px 0;
}
.mode-card {
  position: relative;
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
  padding: 12px 14px;
  cursor: pointer;
  background: var(--color-bg-1);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.mode-card:hover {
  border-color: rgb(var(--primary-6));
}
.mode-card--active {
  border-color: rgb(var(--primary-6));
  box-shadow: 0 0 0 2px rgba(var(--primary-6), 0.15);
  background: rgba(var(--primary-6), 0.03);
}
.mode-card__check {
  position: absolute;
  top: 8px;
  right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgb(var(--primary-6));
  color: var(--color-white);
  font-size: 12px;
}
.mode-card__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.mode-card__badge {
  font-weight: 600;
}
.mode-card__name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mode-card__desc {
  margin: 0 0 10px;
  font-size: 12px;
  line-height: 18px;
  color: var(--color-text-3);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.mode-card__metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px 12px;
  margin-bottom: 8px;
}
.mode-card__metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.mode-card__k {
  font-size: 12px;
  color: var(--color-text-3);
}
.mode-card__v {
  font-size: 13px;
  color: var(--color-text-1);
}
.mode-card__sap {
  font-size: 12px;
  color: var(--color-text-2);
  padding-top: 8px;
  border-top: 1px dashed var(--color-border-2);
}
</style>
