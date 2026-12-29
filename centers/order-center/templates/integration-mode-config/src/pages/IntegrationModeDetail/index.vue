<script setup lang="ts">
/**
 * 集成模式详情页（只读）
 * ------------------------------------------------------------------
 * 套用「详情页」骨架，增补：左侧版本卡片列表 + 右侧「模式情况」信息条。
 * 主体只读分区同新建页五分区。数据 mock。
 */
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Message, Modal } from '@arco-design/web-vue';
import { IconLeft, IconEdit } from '@arco-iconbox/vue-pangea-mobile';
import { MOCK_MODES, MODE_COLOR, SAP_LABEL, type IntegrationMode } from '@/mock/integration';

const router = useRouter();
const route = useRoute();

const mode = ref<IntegrationMode>();
onMounted(() => {
  mode.value = JSON.parse(JSON.stringify(MOCK_MODES.find((m) => m.id === route.params.id) || MOCK_MODES[0]));
});

// ====== 版本（mock） ======
interface Version { id: string; label: string; current: boolean; time: string; by: string }
const versions = computed<Version[]>(() => [
  { id: 'v3', label: 'V3', current: true, time: '2025-06-18', by: 'zhangming' },
  { id: 'v2', label: 'V2', current: false, time: '2025-05-10', by: 'lihua' },
  { id: 'v1', label: 'V1', current: false, time: '2025-03-20', by: 'wangfang' },
]);
const activeVersion = ref('v3');
const isCurrentVersion = computed(() => versions.value.find((v) => v.id === activeVersion.value)?.current);
function selectVersion(id: string) { activeVersion.value = id; }

const deletable = computed(() => (mode.value?.deletable ? '可删除' : '不可删除'));

// 系统配置 / SAP 只读字段
const systemFields = computed(() => mode.value ? [
  { label: 'TMS', value: mode.value.tms },
  { label: 'WMS', value: mode.value.wms },
  { label: 'TMS-WMS', value: mode.value.tmsWms },
  { label: 'WMS-SAP', value: mode.value.wmsSap },
] : []);
const sapFields = computed(() => mode.value ? [
  { label: 'SAP出库过账', value: SAP_LABEL[mode.value.sapOutbound] },
  { label: 'SAP签收过账', value: SAP_LABEL[mode.value.sapReceipt] },
  { label: 'SAP退货过账', value: SAP_LABEL[mode.value.sapReturn] },
] : []);

const strategyColumns = [
  { title: '策略编码', dataIndex: 'code' },
  { title: '策略名称', dataIndex: 'name' },
  { title: '销售组织', dataIndex: 'salesOrg' },
];
const ifaceColumns = [
  { title: '序号', dataIndex: 'seq', width: 80 },
  { title: '接口名', dataIndex: 'name' },
  { title: '接口描述', dataIndex: 'desc' },
];

function goBack() { router.push('/integration-mode'); }
function onEdit() { if (mode.value) router.push(`/integration-mode/edit/${mode.value.id}`); }
function onEnable() {
  Modal.confirm({ title: '启用集成模式', content: `确认启用「模式${mode.value?.code}」？`, okText: '确定', cancelText: '取消',
    onOk: () => { if (mode.value) mode.value.status = 'enabled'; Message.success(`当前集成模式：${mode.value?.code}，已启用`); } });
}
function onDisable() {
  Modal.confirm({ title: '停用集成模式', content: `已有 ${mode.value?.usedByCount} 个逻辑仓绑定该模式，确认停用？`, okText: '确定停用', cancelText: '取消',
    okButtonProps: { status: 'danger' },
    onOk: () => { if (mode.value) mode.value.status = 'disabled'; Message.success(`当前集成模式：${mode.value?.code}，已停用`); } });
}

function goUsage() {
  Message.info('跳转集成模式配置列表，并自动带入「对接模式 = 模式' + mode.value?.code + '」筛选条件');
  router.push('/');
}
</script>

<template>
  <div v-if="mode" class="pg-detail">
    <!-- 顶部操作栏 -->
    <div class="pg-detail__header">
      <div class="pg-detail__header-left">
        <a-button type="text" @click="goBack"><template #icon><IconLeft style="color: var(--color-text-1)" /></template></a-button>
        <h2 class="pg-detail__title">集成模式详情</h2>
        <a-tag v-if="isCurrentVersion" :color="MODE_COLOR[mode.code] || 'arcoblue'">模式{{ mode.code }}</a-tag>
      </div>
      <div class="pg-detail__header-right">
        <template v-if="isCurrentVersion">
          <a-button v-if="mode.status === 'enabled'" status="danger" @click="onDisable">停用</a-button>
          <template v-else>
            <a-button type="primary" @click="onEnable">启用</a-button>
            <a-button @click="onEdit"><template #icon><IconEdit /></template>编辑</a-button>
          </template>
        </template>
      </div>
    </div>

    <!-- 三栏：左版本 / 中详情 / 右模式情况 -->
    <div class="pg-detail__body">
      <!-- 左：版本 -->
      <aside class="pg-detail__versions">
        <div class="pg-detail__side-title">版本记录</div>
        <div
          v-for="v in versions"
          :key="v.id"
          class="pg-detail__ver-card"
          :class="{ 'is-active': activeVersion === v.id }"
          @click="selectVersion(v.id)"
        >
          <div class="pg-detail__ver-head">
            <span class="pg-detail__ver-label">{{ v.label }}</span>
            <a-tag v-if="v.current" color="green" size="small">当前版本</a-tag>
            <a-tag v-else size="small">历史版本</a-tag>
          </div>
          <div class="pg-detail__ver-meta">建立于 {{ v.time }} · {{ v.by }}</div>
        </div>
      </aside>

      <!-- 中：只读详情 -->
      <div class="pg-detail__main pg-collapse-sections">
        <a-alert v-if="!isCurrentVersion" type="warning" class="pg-detail__hist-tip">
          当前查看的是历史版本，模式情况提示当前版本已被更新，历史版本不展示模式状态。
        </a-alert>

        <a-collapse :default-active-key="['basic', 'system', 'sap', 'strategy', 'loms']" :bordered="false" expand-icon-position="left">
          <a-collapse-item key="basic" header="基础信息">
            <a-row :gutter="20">
              <a-col :xs="24" :sm="12" :lg="8"><div class="pg-detail__field"><div class="pg-detail__label">模式标识</div><div class="pg-detail__value">{{ mode.code }}</div></div></a-col>
              <a-col :xs="24" :sm="12" :lg="8"><div class="pg-detail__field"><div class="pg-detail__label">模式名称</div><div class="pg-detail__value">{{ mode.name }}</div></div></a-col>
              <a-col :xs="24" :sm="12" :lg="8"><div class="pg-detail__field"><div class="pg-detail__label">是否可删除</div><div class="pg-detail__value">{{ deletable }}</div></div></a-col>
              <a-col :span="24"><div class="pg-detail__field"><div class="pg-detail__label">模式描述</div><div class="pg-detail__value pg-detail__value--multi">{{ mode.desc || '—' }}</div></div></a-col>
            </a-row>
          </a-collapse-item>

          <a-collapse-item key="system" header="系统配置">
            <a-row :gutter="20">
              <a-col v-for="f in systemFields" :key="f.label" :xs="24" :sm="12" :lg="8">
                <div class="pg-detail__field"><div class="pg-detail__label">{{ f.label }}</div><div class="pg-detail__value">{{ f.value }}</div></div>
              </a-col>
            </a-row>
          </a-collapse-item>

          <a-collapse-item key="sap" header="SAP过账">
            <a-row :gutter="20">
              <a-col v-for="f in sapFields" :key="f.label" :xs="24" :sm="12" :lg="8">
                <div class="pg-detail__field"><div class="pg-detail__label">{{ f.label }}</div><div class="pg-detail__value">{{ f.value }}</div></div>
              </a-col>
            </a-row>
          </a-collapse-item>

          <a-collapse-item key="strategy" header="SAP策略">
            <a-table :columns="strategyColumns" :data="mode.strategies" :pagination="false" row-key="key"
              :bordered="{ wrapper: true }" size="medium">
              <template #empty><a-empty description="无关联 SAP 策略" /></template>
            </a-table>
          </a-collapse-item>

          <a-collapse-item key="loms" header="LOMS接口">
            <a-table :columns="ifaceColumns" :data="mode.interfaces" :pagination="false" row-key="key"
              :bordered="{ wrapper: true }" size="medium">
              <template #empty><a-empty description="无关联 LOMS 接口" /></template>
            </a-table>
          </a-collapse-item>
        </a-collapse>
      </div>

      <!-- 右：模式情况 -->
      <aside class="pg-detail__info">
        <div class="pg-detail__side-title">模式情况</div>
        <div class="pg-detail__info-card">
          <div class="pg-detail__info-usage">
            当前模式已被
            <a-link @click="goUsage">{{ mode.usedByCount }}</a-link>
            个逻辑仓使用
          </div>
          <a-divider :margin="12" />
          <div class="pg-detail__info-row"><span>创建人</span><b>{{ mode.creator }}</b></div>
          <div class="pg-detail__info-row"><span>创建时间</span><b>{{ mode.createTime }}</b></div>
          <div class="pg-detail__info-row"><span>修改人</span><b>{{ mode.modifier }}</b></div>
          <div class="pg-detail__info-row"><span>修改时间</span><b>{{ mode.modifyTime }}</b></div>
          <div v-if="isCurrentVersion" class="pg-detail__info-row">
            <span>状态</span>
            <a-badge :status="mode.status === 'enabled' ? 'success' : 'danger'" :text="mode.status === 'enabled' ? '已启用' : '已停用'" />
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.pg-detail {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}
.pg-detail__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
  flex-shrink: 0;
}
.pg-detail__header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-detail__title {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-1);
  margin: 0;
  line-height: 28px;
}
.pg-detail__header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-detail__body {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  min-height: 0;
  overflow: hidden;
}
.pg-detail__side-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-1);
  margin-bottom: 12px;
}
.pg-detail__versions {
  width: 200px;
  flex-shrink: 0;
  overflow-y: auto;
}
.pg-detail__ver-card {
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
  padding: 10px 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.pg-detail__ver-card:hover {
  border-color: rgb(var(--primary-6));
}
.pg-detail__ver-card.is-active {
  border-color: rgb(var(--primary-6));
  background: rgba(var(--primary-6), 0.04);
}
.pg-detail__ver-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.pg-detail__ver-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-detail__ver-meta {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-detail__main {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
}
.pg-detail__hist-tip {
  margin-bottom: 12px;
}
.pg-detail__field {
  margin-bottom: 20px;
}
.pg-detail__label {
  margin-bottom: 4px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-detail__value {
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
  overflow-wrap: anywhere;
}
.pg-detail__value--multi {
  white-space: pre-line;
}
.pg-detail__info {
  width: 260px;
  flex-shrink: 0;
  overflow-y: auto;
}
.pg-detail__info-card {
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
  padding: 16px;
  background: var(--color-fill-1);
}
.pg-detail__info-usage {
  font-size: 13px;
  color: var(--color-text-2);
}
.pg-detail__info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: var(--color-text-2);
  margin-bottom: 10px;
}
.pg-detail__info-row b {
  color: var(--color-text-1);
  font-weight: 500;
}
@media (max-width: 1400px) {
  .pg-detail__info {
    width: 220px;
  }
}
@media (max-width: 1200px) {
  .pg-detail__body {
    flex-direction: column;
    overflow-y: auto;
  }
  .pg-detail__versions {
    width: 100%;
    display: flex;
    gap: 8px;
    overflow-x: auto;
  }
  .pg-detail__ver-card {
    min-width: 180px;
    margin-bottom: 0;
  }
  .pg-detail__info {
    width: 100%;
  }
}
</style>
