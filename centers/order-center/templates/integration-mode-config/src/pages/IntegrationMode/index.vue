<script setup lang="ts">
/**
 * 集成模式管理列表页
 * ------------------------------------------------------------------
 * 套用「卡片列表页」：一个集成模式一行卡片，按模式标识升序。
 * 操作按钮按状态显隐；启用/停用/删除为二次确认弹窗。数据 mock。
 */
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Message, Modal } from '@arco-design/web-vue';
import { IconPlus, IconCheck } from '@arco-iconbox/vue-pangea-mobile';
import { MOCK_MODES, MODE_COLOR, type IntegrationMode } from '@/mock/integration';

const router = useRouter();
const pageTitle = '集成模式管理';

const modes = ref<IntegrationMode[]>(
  JSON.parse(JSON.stringify(MOCK_MODES)).sort((a: IntegrationMode, b: IntegrationMode) => a.code.localeCompare(b.code)),
);

// ✓ 展示规则
function tmsOk(v: string) { return v !== '无'; }
function wmsOk(v: string) { return v === '三方WMS' || v === 'LOMS/三方WMS'; }
function tmsWmsOk(v: string) { return v === '已对接'; }
function wmsSapOk(v: string) { return v === '已对接'; }
function metrics(m: IntegrationMode) {
  return [
    { k: 'TMS', v: m.tms, ok: tmsOk(m.tms) },
    { k: 'WMS', v: m.wms, ok: wmsOk(m.wms) },
    { k: 'TMS-WMS', v: m.tmsWms, ok: tmsWmsOk(m.tmsWms) },
    { k: 'WMS-SAP', v: m.wmsSap, ok: wmsSapOk(m.wmsSap) },
  ];
}

const modeCount = computed(() => modes.value.length);

function onCreate() {
  if (modeCount.value >= 26) {
    Message.warning('模式标识已用尽（A~Z），请先停用并删除已有模式');
    return;
  }
  router.push('/integration-mode/create');
}
function onView(m: IntegrationMode) { router.push(`/integration-mode/detail/${m.id}`); }
function onEdit(m: IntegrationMode) { router.push(`/integration-mode/edit/${m.id}`); }
function onLog() { Message.info('日志：沿用通用能力（演示略）'); }

function onEnable(m: IntegrationMode) {
  Modal.confirm({
    title: '启用集成模式',
    content: `确认启用「模式${m.code} - ${m.name}」？启用后可被逻辑仓配置引用。`,
    okText: '确定', cancelText: '取消',
    onOk: () => { m.status = 'enabled'; Message.success(`当前集成模式：${m.code}，已启用`); },
  });
}
function onDisable(m: IntegrationMode) {
  Modal.confirm({
    title: '停用集成模式',
    content: m.usedByCount > 0
      ? `已有 ${m.usedByCount} 个逻辑仓绑定该模式，请问是否继续？停用后新订单将无法按该模式履约。`
      : `确认停用「模式${m.code} - ${m.name}」？`,
    okText: '确定停用', cancelText: '取消',
    okButtonProps: { status: 'danger' },
    onOk: () => { m.status = 'disabled'; Message.success(`当前集成模式：${m.code}，已停用`); },
  });
}
function onDelete(m: IntegrationMode) {
  if (m.usedByCount > 0) {
    Modal.warning({
      title: '无法删除',
      content: `已有 ${m.usedByCount} 个逻辑仓绑定该模式，请清空模式下绑定的逻辑仓后再重试。`,
      okText: '我知道了',
    });
    return;
  }
  Modal.confirm({
    title: '删除集成模式',
    content: `确认删除「模式${m.code} - ${m.name}」？删除后不可恢复。`,
    okText: '确定删除', cancelText: '取消',
    okButtonProps: { status: 'danger' },
    onOk: () => { modes.value = modes.value.filter((x) => x.id !== m.id); Message.success('删除成功'); },
  });
}
</script>

<template>
  <div class="pg-mode">
    <!-- 页头 -->
    <div class="pg-mode__header">
      <h2 class="pg-mode__title">{{ pageTitle }}</h2>
      <a-button type="primary" @click="onCreate"><template #icon><IconPlus /></template>新增模式</a-button>
    </div>

    <!-- 卡片区 -->
    <div class="pg-mode__body">
      <a-empty v-if="!modeCount" class="pg-mode__empty">
        <template #description>暂无集成模式，点击右上角新增</template>
        <a-button type="primary" @click="onCreate"><template #icon><IconPlus /></template>新增模式</a-button>
      </a-empty>

      <div v-else class="pg-mode__list">
        <a-card v-for="m in modes" :key="m.id" class="pg-mode__card" :bordered="true">
          <div class="pg-mode__card-inner">
            <!-- 模式信息区 -->
            <div class="pg-mode__info">
              <div class="pg-mode__info-head">
                <a-tag :color="MODE_COLOR[m.code] || 'arcoblue'" class="pg-mode__badge">模式{{ m.code }}</a-tag>
                <span class="pg-mode__name">{{ m.name }}</span>
                <a-badge :status="m.status === 'enabled' ? 'success' : 'danger'" :text="m.status === 'enabled' ? '已启用' : '已停用'" />
              </div>
              <a-tooltip :content="m.desc">
                <p class="pg-mode__desc">{{ m.desc }}</p>
              </a-tooltip>
            </div>

            <!-- 系统配置区 -->
            <div class="pg-mode__metrics">
              <div v-for="mt in metrics(m)" :key="mt.k" class="pg-mode__metric">
                <div class="pg-mode__metric-k">
                  {{ mt.k }}
                  <IconCheck v-if="mt.ok" class="pg-mode__metric-ok" />
                </div>
                <div class="pg-mode__metric-v">{{ mt.v }}</div>
              </div>
            </div>

            <!-- 操作区 -->
            <div class="pg-mode__ops">
              <a-link @click="onView(m)">查看</a-link>
              <template v-if="m.status === 'enabled'">
                <a-link @click="onDisable(m)">停用</a-link>
              </template>
              <template v-else>
                <a-link @click="onEnable(m)">启用</a-link>
                <a-link @click="onEdit(m)">编辑</a-link>
                <a-link v-if="m.deletable" status="danger" @click="onDelete(m)">删除</a-link>
              </template>
              <a-link @click="onLog">日志</a-link>
            </div>
          </div>
        </a-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pg-mode {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}
.pg-mode__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--color-border-2);
  flex-shrink: 0;
}
.pg-mode__title {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-1);
  margin: 0;
  line-height: 28px;
}
.pg-mode__body {
  flex: 1;
  padding: 16px;
  min-height: 0;
  overflow-y: auto;
}
.pg-mode__empty {
  padding-top: 80px;
}
.pg-mode__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pg-mode__card {
  border-radius: var(--border-radius-large);
}
.pg-mode__card-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}
.pg-mode__info {
  flex: 1;
  min-width: 240px;
}
.pg-mode__info-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.pg-mode__badge {
  font-weight: 600;
}
.pg-mode__name {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-mode__desc {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--color-text-3);
  max-width: 520px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pg-mode__metrics {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.pg-mode__metric {
  min-width: 120px;
  padding: 8px 12px;
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
}
.pg-mode__metric-k {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-3);
  margin-bottom: 2px;
}
.pg-mode__metric-ok {
  color: rgb(var(--success-6));
  font-size: 13px;
}
.pg-mode__metric-v {
  font-size: 13px;
  color: var(--color-text-1);
}
.pg-mode__ops {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  flex-wrap: wrap;
}
</style>
