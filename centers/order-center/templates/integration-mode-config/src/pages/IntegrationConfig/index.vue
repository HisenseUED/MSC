<script setup lang="ts">
/**
 * 集成模式配置列表页
 * ------------------------------------------------------------------
 * 套用「简单列表页」骨架，增补：多条件高级筛选面板 + 平铺/分组视图切换 +
 * 开始/编辑配置、批量勾选配置、批量条件配置、同步仓库、导入 等弹窗。
 * 数据全部为 mock。
 */
import { ref, reactive, computed } from 'vue';
import { Message, Modal } from '@arco-design/web-vue';
import {
  IconSearch, IconRefresh, IconSave, IconUp, IconDown, IconSync, IconImport,
  IconExport, IconApps, IconUnorderedList, IconHistory, IconUpload,
} from '@arco-iconbox/vue-pangea-mobile';
import ModeSelectGrid from '@/components/ModeSelectGrid.vue';
import {
  MOCK_WAREHOUSES, MODE_COLOR, CONFIG_STATUS_META, enabledModes,
  COUNTRY_OPTIONS, WAREHOUSE_TYPE_OPTIONS, SALES_ORG_OPTIONS, FACTORY_OPTIONS,
  QUALITY_LEVEL_OPTIONS, CONFIG_STATUS_OPTIONS, MODE_STATUS_OPTIONS, BIZ_TYPE_OPTIONS,
  RETURN_WAREHOUSE_OPTIONS, TMS_OPTIONS, WMS_OPTIONS, TMS_WMS_OPTIONS, WMS_SAP_OPTIONS,
  type WarehouseRow, type IntegrationMode,
} from '@/mock/integration';

const pageTitle = '集成模式配置';

// ====== 数据（拷贝一份到本地 ref，配置操作即时反映） ======
const rows = ref<WarehouseRow[]>(JSON.parse(JSON.stringify(MOCK_WAREHOUSES)));
const loading = ref(false);
const selectedKeys = ref<string[]>([]);

// ====== 视图切换 ======
const viewMode = ref<'tile' | 'group'>('tile');

// ====== 筛选方案 / 基础搜索 ======
const filterPlan = ref();

// ====== 高级筛选 ======
const advancedVisible = ref(true);
const filter = reactive({
  logicCode: '', warehouseName: '', physicalCode: '',
  country: [] as string[], warehouseType: [] as string[], salesOrg: [] as string[],
  factory: [] as string[], qualityLevel: [] as string[], configStatus: [] as string[],
  modeStatus: [] as string[], mode: undefined as string | undefined, bizType: [] as string[],
  returnWarehouse: undefined as string | undefined, tms: undefined as string | undefined,
  wms: undefined as string | undefined, tmsWms: undefined as string | undefined,
  wmsSap: undefined as string | undefined, creator: '', modifier: '',
  createTime: [] as string[], modifyTime: [] as string[],
});
const modeFilterOptions = computed(() =>
  enabledModes().map((m) => ({ value: m.code, label: `模式${m.code} - ${m.name}` })),
);

function onQuery() {
  loading.value = true;
  setTimeout(() => { loading.value = false; Message.success('查询完成'); }, 300);
}
function onReset() {
  Object.assign(filter, {
    logicCode: '', warehouseName: '', physicalCode: '', country: [], warehouseType: [],
    salesOrg: [], factory: [], qualityLevel: [], configStatus: [], modeStatus: [],
    mode: undefined, bizType: [], returnWarehouse: undefined, tms: undefined, wms: undefined,
    tmsWms: undefined, wmsSap: undefined, creator: '', modifier: '', createTime: [], modifyTime: [],
  });
}
function onSavePlan() { Message.success('筛选方案已保存'); }

// ====== 表格列 ======
const columns = [
  { title: '逻辑仓编码', dataIndex: 'logicCode', width: 110, fixed: 'left' as const },
  { title: '仓库名称', dataIndex: 'warehouseName', width: 140 },
  { title: '物理仓编码', dataIndex: 'physicalCode', width: 110 },
  { title: '国家/区域', dataIndex: 'country', width: 130 },
  { title: '仓库类型', dataIndex: 'warehouseType', width: 100 },
  { title: '销售组织', dataIndex: 'salesOrg', width: 90 },
  { title: '工厂', dataIndex: 'factory', width: 80 },
  { title: '业务类型', dataIndex: 'bizType', width: 100 },
  { title: '是否退货仓库', dataIndex: 'returnWarehouse', width: 110 },
  { title: '质量等级', dataIndex: 'qualityLevel', width: 90 },
  { title: '配置状态', dataIndex: 'configStatus', slotName: 'configStatus', width: 110 },
  { title: '对接模式标识', dataIndex: 'modeCode', slotName: 'modeCode', width: 120 },
  { title: '对接模式名称', dataIndex: 'modeName', slotName: 'modeName', width: 150 },
  { title: '模式状态', dataIndex: 'modeStatus', slotName: 'modeStatus', width: 100 },
  { title: 'TMS', dataIndex: 'tms', slotName: 'dash', width: 90 },
  { title: 'WMS', dataIndex: 'wms', slotName: 'dash', width: 130 },
  { title: 'TMS-WMS', dataIndex: 'tmsWms', slotName: 'dash', width: 100 },
  { title: 'WMS-SAP', dataIndex: 'wmsSap', slotName: 'dash', width: 100 },
  { title: '创建人', dataIndex: 'creator', width: 110 },
  { title: '创建时间', dataIndex: 'createTime', width: 170 },
  { title: '修改人', dataIndex: 'modifier', width: 110 },
  { title: '修改时间', dataIndex: 'modifyTime', width: 170 },
  { title: '操作', slotName: 'actions', width: 150, fixed: 'right' as const },
];

// ====== 分页 ======
const pagination = reactive({ current: 1, pageSize: 10, total: rows.value.length });
const pagedRows = computed(() => {
  const start = (pagination.current - 1) * pagination.pageSize;
  return rows.value.slice(start, start + pagination.pageSize);
});
function onPageChange(p: number) { pagination.current = p; }
function onPageSizeChange(s: number) { pagination.pageSize = s; pagination.current = 1; }

// ====== 分组视图数据 ======
interface Group { name: string; code: string; country: string; rows: WarehouseRow[] }
const groups = computed<Group[]>(() => {
  const map = new Map<string, Group>();
  for (const r of rows.value) {
    const key = r.physicalCode;
    if (!map.has(key)) map.set(key, { name: r.warehouseName, code: r.physicalCode, country: r.country, rows: [] });
    map.get(key)!.rows.push(r);
  }
  return Array.from(map.values());
});
const groupActiveKeys = ref<string[]>([]);
groupActiveKeys.value = groups.value.map((g) => g.code);
const groupColumns = columns.filter((c) => !['warehouseName', 'physicalCode'].includes(c.dataIndex || '')).map((c) =>
  c.fixed === 'left' ? { ...c, fixed: undefined } : c,
);

// ====== 同步仓库 ======
function onSync() {
  Modal.confirm({
    title: '同步仓库',
    content: '确认后开始同步，新增仓库的配置状态为"待配置"，已有配置不会被覆盖，确认同步？',
    okText: '确认同步',
    cancelText: '取消',
    onOk: () => {
      Message.loading({ content: '同步开始，完成后将通知您', duration: 1200 });
      setTimeout(() => {
        Modal.info({
          title: '同步完成',
          content: '新增逻辑仓 2 个 / 更新 3 个 / 停用 1 个 / 失败 0 个，列表已刷新。',
        });
      }, 1300);
    },
  });
}

// ====== 导入 / 导出 ======
const importVisible = ref(false);
function onExport() { Message.success('导出任务已提交，完成后可在下载中心查看'); }
function confirmImport() { importVisible.value = false; Message.success('导入成功：新增 0 行，更新 5 行'); }

// ====== 开始/编辑配置（单个，520） ======
const configVisible = ref(false);
const configRow = ref<WarehouseRow | null>(null);
const configSelected = ref<string | undefined>();
const availableModes = computed<IntegrationMode[]>(() => enabledModes());
const disabledModeWarn = computed(() =>
  configRow.value?.configStatus === 'configured' && configRow.value?.modeStatus === 'disabled'
    ? configRow.value?.modeName : '',
);

function openConfig(row: WarehouseRow) {
  configRow.value = row;
  const bound = availableModes.value.find((m) => m.code === row.modeCode);
  configSelected.value = bound?.id;
  configVisible.value = true;
}
function confirmConfig() {
  const row = configRow.value;
  if (!row) return;
  const mode = availableModes.value.find((m) => m.id === configSelected.value);
  if (!mode && row.configStatus === 'pending') {
    configVisible.value = false;
    Message.info('未选择模式');
    return;
  }
  if (mode && mode.code === row.modeCode) {
    configVisible.value = false;
    Message.info('配置未发生变化');
    return;
  }
  applyModeToRow(row, mode);
  configVisible.value = false;
  Message.success(mode ? `已为 ${row.logicCode} 配置「模式${mode.code}」` : `已清空 ${row.logicCode} 的配置`);
}
function applyModeToRow(row: WarehouseRow, mode?: IntegrationMode) {
  const target = rows.value.find((r) => r.id === row.id);
  if (!target) return;
  if (mode) {
    target.configStatus = 'configured';
    target.modeCode = mode.code;
    target.modeName = mode.name;
    target.modeStatus = mode.status === 'enabled' ? 'enabled' : 'disabled';
    target.tms = mode.tms; target.wms = mode.wms; target.tmsWms = mode.tmsWms; target.wmsSap = mode.wmsSap;
  } else {
    target.configStatus = 'pending';
    target.modeCode = undefined; target.modeName = undefined; target.modeStatus = undefined;
    target.tms = undefined; target.wms = undefined; target.tmsWms = undefined; target.wmsSap = undefined;
  }
  target.modifyTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
  target.modifier = 'current.user';
}

// ====== 批量配置 ======
// 1) 批量勾选配置（1000，含表格）
const batchCheckVisible = ref(false);
const batchCheckSelected = ref<string | undefined>();
const checkedRows = computed(() => rows.value.filter((r) => selectedKeys.value.includes(r.id)));
function openBatchCheck() {
  if (!selectedKeys.value.length) { Message.warning('当前未勾选数据，请至少勾选一行后点击操作'); return; }
  batchCheckSelected.value = undefined;
  batchCheckVisible.value = true;
}
const batchCheckColumns = [
  { title: '逻辑仓编码', dataIndex: 'logicCode' },
  { title: '仓库名称', dataIndex: 'warehouseName' },
  { title: '物理仓编码', dataIndex: 'physicalCode' },
  { title: '国家/区域', dataIndex: 'country' },
  { title: '当前配置状态', dataIndex: 'configStatus', slotName: 'cs' },
  { title: '操作', slotName: 'rm', width: 80 },
];
function removeChecked(id: string) {
  selectedKeys.value = selectedKeys.value.filter((k) => k !== id);
  if (!selectedKeys.value.length) { batchCheckVisible.value = false; Message.info('已取消全部勾选'); }
}
function confirmBatchCheck() {
  const mode = availableModes.value.find((m) => m.id === batchCheckSelected.value);
  if (!mode) { Message.warning('请选择一个集成模式'); return; }
  const targets = checkedRows.value;
  targets.forEach((r) => applyModeToRow(r, mode));
  batchCheckVisible.value = false;
  Message.success(`批量配置完成：成功 ${targets.length} 条，失败 0 条`);
  selectedKeys.value = [];
}

// 2) 批量条件配置（720）
const batchCondVisible = ref(false);
const batchCondSelected = ref<string | undefined>();
const dimension = ref<string | undefined>();
const dimensionValue = ref<string | undefined>();
const DIMENSIONS = [
  { value: 'salesOrg', label: '按销售组织' },
  { value: 'country', label: '按国家/区域' },
  { value: 'factory', label: '按工厂' },
  { value: 'bizType', label: '按业务类型' },
  { value: 'warehouseType', label: '按仓库类型' },
];
const dimensionValueOptions = computed(() => {
  if (!dimension.value) return [];
  const set = new Set(rows.value.map((r) => (r as any)[dimension.value!]).filter(Boolean));
  return Array.from(set).map((v) => ({ value: String(v), label: String(v) }));
});
const previewRows = computed(() => {
  if (!dimension.value || !dimensionValue.value) return [];
  return rows.value.filter((r) => (r as any)[dimension.value!] === dimensionValue.value);
});
function onDimensionChange() { dimensionValue.value = undefined; }
function openBatchCond() {
  if (selectedKeys.value.length) {
    Message.info(`批量条件配置将忽略当前勾选的 ${selectedKeys.value.length} 项，以条件匹配结果为准`);
  }
  dimension.value = undefined; dimensionValue.value = undefined; batchCondSelected.value = undefined;
  batchCondVisible.value = true;
}
function confirmBatchCond() {
  const mode = availableModes.value.find((m) => m.id === batchCondSelected.value);
  if (!mode) { Message.warning('请选择一个集成模式'); return; }
  if (!previewRows.value.length) { Message.warning('当前条件未匹配到任何逻辑仓'); return; }
  const n = previewRows.value.length;
  previewRows.value.forEach((r) => applyModeToRow(r, mode));
  batchCondVisible.value = false;
  Message.success(`批量条件配置完成：成功 ${n} 条，失败 0 条`);
}

const previewColumns = [
  { title: '逻辑仓编码', dataIndex: 'logicCode' },
  { title: '仓库名称', dataIndex: 'warehouseName' },
  { title: '国家/区域', dataIndex: 'country' },
  { title: '配置状态', dataIndex: 'configStatus', slotName: 'cs' },
];

function onLog() { Message.info('日志：沿用通用能力（演示略）'); }

// 表格插槽 record 为 any，统一用 helper 取配置状态展示元数据（避免 any 索引类型报错）
function statusMeta(s: string) {
  return CONFIG_STATUS_META[s as WarehouseRow['configStatus']];
}
</script>

<template>
  <div class="pg-cfg">
    <!-- 页头 -->
    <div class="pg-cfg__header">
      <div class="pg-cfg__title-row">
        <h2 class="pg-cfg__title">{{ pageTitle }}</h2>
        <div class="pg-cfg__title-right">
          <a-select v-model="filterPlan" placeholder="筛选方案" size="small" allow-clear :style="{ width: '140px' }" />
          <a-button size="small" @click="advancedVisible = !advancedVisible">
            <template #icon><IconUp v-if="advancedVisible" /><IconDown v-else /></template>
            筛选
          </a-button>
        </div>
      </div>

      <!-- 高级筛选面板 -->
      <div v-show="advancedVisible" class="pg-cfg__filter">
        <a-row :gutter="[24, 12]">
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">逻辑仓编码</span>
            <a-input v-model="filter.logicCode" size="small" placeholder="多个用英文逗号隔开" allow-clear /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">仓库名称</span>
            <a-input v-model="filter.warehouseName" size="small" placeholder="多个用英文逗号隔开" allow-clear /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">物理仓编码</span>
            <a-input v-model="filter.physicalCode" size="small" placeholder="多个用英文逗号隔开" allow-clear /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">国家/区域</span>
            <a-select v-model="filter.country" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="COUNTRY_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">仓库类型</span>
            <a-select v-model="filter.warehouseType" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="WAREHOUSE_TYPE_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">销售组织</span>
            <a-select v-model="filter.salesOrg" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="SALES_ORG_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">工厂</span>
            <a-select v-model="filter.factory" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="FACTORY_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">质量等级</span>
            <a-select v-model="filter.qualityLevel" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="QUALITY_LEVEL_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">配置状态</span>
            <a-select v-model="filter.configStatus" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="CONFIG_STATUS_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">模式状态</span>
            <a-select v-model="filter.modeStatus" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="MODE_STATUS_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">对接模式</span>
            <a-select v-model="filter.mode" size="small" placeholder="请选择" allow-clear :options="modeFilterOptions" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">业务类型</span>
            <a-select v-model="filter.bizType" size="small" placeholder="请选择" multiple allow-clear :max-tag-count="1"
              :options="BIZ_TYPE_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">是否退货仓</span>
            <a-select v-model="filter.returnWarehouse" size="small" placeholder="请选择" allow-clear :options="RETURN_WAREHOUSE_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">TMS</span>
            <a-select v-model="filter.tms" size="small" placeholder="请选择" allow-clear :options="TMS_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">WMS</span>
            <a-select v-model="filter.wms" size="small" placeholder="请选择" allow-clear :options="WMS_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">TMS-WMS</span>
            <a-select v-model="filter.tmsWms" size="small" placeholder="请选择" allow-clear :options="TMS_WMS_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">WMS-SAP</span>
            <a-select v-model="filter.wmsSap" size="small" placeholder="请选择" allow-clear :options="WMS_SAP_OPTIONS" /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">创建人</span>
            <a-input v-model="filter.creator" size="small" placeholder="请输入" allow-clear /></div></a-col>
          <a-col :xs="24" :sm="12" :lg="8" :xl="6"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">修改人</span>
            <a-input v-model="filter.modifier" size="small" placeholder="请输入" allow-clear /></div></a-col>
          <a-col :xs="24" :sm="24" :lg="16" :xl="12"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">创建时间</span>
            <a-range-picker v-model="filter.createTime" size="small" show-time style="width: 100%" /></div></a-col>
          <a-col :xs="24" :sm="24" :lg="16" :xl="12"><div class="pg-cfg__f-item"><span class="pg-cfg__f-label">修改时间</span>
            <a-range-picker v-model="filter.modifyTime" size="small" show-time style="width: 100%" /></div></a-col>
          <a-col :span="24">
            <div class="pg-cfg__f-actions">
              <a-button size="small" @click="onSavePlan"><template #icon><IconSave /></template></a-button>
              <a-button size="small" @click="onReset"><template #icon><IconRefresh /></template>重置</a-button>
              <a-button type="primary" size="small" @click="onQuery"><template #icon><IconSearch /></template>查询</a-button>
            </div>
          </a-col>
        </a-row>
      </div>
    </div>

    <!-- 列表区 -->
    <div class="pg-cfg__body">
      <div class="pg-cfg__toolbar">
        <a-space :size="8" wrap>
          <a-dropdown @select="(v) => (v === 'check' ? openBatchCheck() : openBatchCond())">
            <a-button type="primary" size="small">
              批量配置<template #icon><IconDown /></template>
            </a-button>
            <template #content>
              <a-doption value="check">批量勾选配置</a-doption>
              <a-doption value="cond">批量条件配置</a-doption>
            </template>
          </a-dropdown>
          <a-button size="small" @click="onSync"><template #icon><IconSync /></template>同步仓库</a-button>
          <a-button size="small" @click="importVisible = true"><template #icon><IconImport /></template>导入</a-button>
          <a-button size="small" @click="onExport"><template #icon><IconExport /></template>导出</a-button>
          <a-button size="small" @click="onLog"><template #icon><IconHistory /></template>日志</a-button>
        </a-space>
        <a-radio-group v-model="viewMode" type="button" size="small">
          <a-radio value="tile"><IconApps /> 平铺</a-radio>
          <a-radio value="group"><IconUnorderedList /> 分组</a-radio>
        </a-radio-group>
      </div>

      <!-- 平铺视图 -->
      <div v-if="viewMode === 'tile'" class="pg-cfg__table-wrap">
        <a-table
          :columns="columns"
          :data="pagedRows"
          :loading="loading"
          :pagination="false"
          :row-selection="{ type: 'checkbox', showCheckedAll: true }"
          v-model:selected-keys="selectedKeys"
          row-key="id"
          :bordered="{ wrapper: true }"
          size="medium"
          :scroll="{ x: 2800, y: '100%' }"
          class="pg-cfg__table"
        >
          <template #configStatus="{ record }">
            <a-badge :status="statusMeta(record.configStatus).badge" :text="statusMeta(record.configStatus).label" />
          </template>
          <template #modeCode="{ record }">
            <a-tag v-if="record.modeCode" :color="MODE_COLOR[record.modeCode] || 'arcoblue'">模式{{ record.modeCode }}</a-tag>
            <span v-else>–</span>
          </template>
          <template #modeName="{ record }">
            <a-tooltip v-if="record.modeName" :content="record.modeName"><span class="pg-cfg__ellipsis">{{ record.modeName }}</span></a-tooltip>
            <span v-else>–</span>
          </template>
          <template #modeStatus="{ record }">
            <span v-if="!record.modeStatus">–</span>
            <a-badge v-else :status="record.modeStatus === 'enabled' ? 'success' : 'danger'" :text="record.modeStatus === 'enabled' ? '已启用' : '已停用'" />
          </template>
          <template #dash="{ record, column }">
            {{ record[column.dataIndex] || '–' }}
          </template>
          <template #actions="{ record }">
            <a-space :size="8">
              <a-link v-if="record.configStatus === 'pending'" @click="openConfig(record)">开始配置</a-link>
              <a-link v-else-if="record.configStatus === 'configured'" @click="openConfig(record)">编辑配置</a-link>
              <a-link @click="onLog">日志</a-link>
            </a-space>
          </template>
        </a-table>
      </div>

      <!-- 分组视图 -->
      <div v-else class="pg-cfg__group-wrap">
        <a-collapse v-model:active-key="groupActiveKeys" :bordered="false">
          <a-collapse-item v-for="g in groups" :key="g.code" :header="g.name">
            <template #extra>
              <span class="pg-cfg__group-meta">{{ g.code }} · {{ g.country }} · 共 {{ g.rows.length }} 个逻辑仓</span>
            </template>
            <a-table :columns="groupColumns" :data="g.rows" :pagination="false" row-key="id"
              :bordered="{ wrapper: true }" size="medium" :scroll="{ x: 2500 }">
              <template #configStatus="{ record }">
                <a-badge :status="statusMeta(record.configStatus).badge" :text="statusMeta(record.configStatus).label" />
              </template>
              <template #modeCode="{ record }">
                <a-tag v-if="record.modeCode" :color="MODE_COLOR[record.modeCode] || 'arcoblue'">模式{{ record.modeCode }}</a-tag>
                <span v-else>–</span>
              </template>
              <template #modeName="{ record }">
                <span>{{ record.modeName || '–' }}</span>
              </template>
              <template #modeStatus="{ record }">
                <span v-if="!record.modeStatus">–</span>
                <a-badge v-else :status="record.modeStatus === 'enabled' ? 'success' : 'danger'" :text="record.modeStatus === 'enabled' ? '已启用' : '已停用'" />
              </template>
              <template #dash="{ record, column }">{{ record[column.dataIndex] || '–' }}</template>
              <template #actions="{ record }">
                <a-space :size="8">
                  <a-link v-if="record.configStatus === 'pending'" @click="openConfig(record)">开始配置</a-link>
                  <a-link v-else-if="record.configStatus === 'configured'" @click="openConfig(record)">编辑配置</a-link>
                  <a-link @click="onLog">日志</a-link>
                </a-space>
              </template>
            </a-table>
          </a-collapse-item>
        </a-collapse>
      </div>

      <!-- 分页（仅平铺视图） -->
      <div v-if="viewMode === 'tile'" class="pg-cfg__pagination">
        <span class="pg-cfg__total">共{{ pagination.total }}条</span>
        <a-pagination
          v-model:current="pagination.current"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          size="small"
          show-jumper
          show-page-size
          @change="onPageChange"
          @page-size-change="onPageSizeChange"
        />
      </div>
    </div>

    <!-- 开始/编辑配置弹窗（520） -->
    <a-modal v-model:visible="configVisible" :width="520" title-align="start" unmount-on-close @ok="confirmConfig">
      <template #title>{{ configRow?.configStatus === 'pending' ? '开始配置' : '编辑配置' }}</template>
      <div class="pg-cfg__modal-tip">逻辑仓：<b>{{ configRow?.logicCode }}</b>（{{ configRow?.warehouseName }}）· 模式仅可单选</div>
      <a-alert v-if="disabledModeWarn" type="warning" class="pg-cfg__warn">
        当前配置的「{{ disabledModeWarn }}」已停用，如需保留请点取消，重新选择将覆盖原配置
      </a-alert>
      <ModeSelectGrid v-model="configSelected" :modes="availableModes" />
    </a-modal>

    <!-- 批量勾选配置弹窗（1000，含表格） -->
    <a-modal v-model:visible="batchCheckVisible" :width="1000" title="批量勾选配置" title-align="start" unmount-on-close
      :body-style="{ maxHeight: '70vh', overflowY: 'auto' }" @ok="confirmBatchCheck">
      <div class="pg-cfg__modal-tip">已勾选 <b>{{ checkedRows.length }}</b> 个逻辑仓，将统一配置为所选模式：</div>
      <a-table :columns="batchCheckColumns" :data="checkedRows" :pagination="{ pageSize: 5 }" row-key="id"
        :bordered="{ wrapper: true }" size="medium">
        <template #cs="{ record }">
          <a-badge :status="statusMeta(record.configStatus).badge" :text="statusMeta(record.configStatus).label" />
        </template>
        <template #rm="{ record }"><a-link status="danger" @click="removeChecked(record.id)">移除</a-link></template>
      </a-table>
      <a-divider>选择集成模式</a-divider>
      <ModeSelectGrid v-model="batchCheckSelected" :modes="availableModes" />
    </a-modal>

    <!-- 批量条件配置弹窗（720） -->
    <a-modal v-model:visible="batchCondVisible" :width="720" title="批量条件配置" title-align="start" unmount-on-close
      :body-style="{ maxHeight: '70vh', overflowY: 'auto' }" @ok="confirmBatchCond">
      <a-form :model="{}" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="配置维度">
              <a-select v-model="dimension" placeholder="请选择配置维度" :options="DIMENSIONS" @change="onDimensionChange" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="维度值">
              <a-select v-model="dimensionValue" placeholder="请选择" allow-clear :options="dimensionValueOptions" :disabled="!dimension" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <div class="pg-cfg__modal-tip">匹配到 <b>{{ previewRows.length }}</b> 个逻辑仓（预览）：</div>
      <a-table :columns="previewColumns" :data="previewRows" :pagination="{ pageSize: 5 }" row-key="id"
        :bordered="{ wrapper: true }" size="medium">
        <template #cs="{ record }">
          <a-badge :status="statusMeta(record.configStatus).badge" :text="statusMeta(record.configStatus).label" />
        </template>
      </a-table>
      <a-divider>选择集成模式</a-divider>
      <ModeSelectGrid v-model="batchCondSelected" :modes="availableModes" />
    </a-modal>

    <!-- 导入弹窗（520） -->
    <a-modal v-model:visible="importVisible" :width="520" title="导入" title-align="start" unmount-on-close @ok="confirmImport">
      <a-space direction="vertical" fill :size="16">
        <a-link><IconExport /> 下载导入模板</a-link>
        <a-upload draggable :auto-upload="false" :limit="1" tip="仅支持 .xlsx 文件，单文件不超过 10MB">
          <template #upload-button>
            <div class="pg-cfg__upload">
              <IconUpload style="font-size: 28px; color: rgb(var(--primary-6))" />
              <div class="pg-cfg__upload-text">点击或拖拽文件到此处上传</div>
            </div>
          </template>
        </a-upload>
      </a-space>
    </a-modal>
  </div>
</template>

<style scoped>
.pg-cfg {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}
.pg-cfg__header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--color-border-2);
  flex-shrink: 0;
}
.pg-cfg__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pg-cfg__title {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-1);
  margin: 0;
  line-height: 28px;
}
.pg-cfg__title-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-cfg__filter {
  padding: 16px;
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-3);
  border-radius: var(--border-radius-medium);
}
.pg-cfg__f-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-cfg__f-label {
  flex-shrink: 0;
  width: 76px;
  text-align: right;
  font-size: 13px;
  color: var(--color-text-2);
}
.pg-cfg__f-item :deep(.arco-input-wrapper),
.pg-cfg__f-item :deep(.arco-select),
.pg-cfg__f-item :deep(.arco-picker) {
  flex: 1;
}
.pg-cfg__f-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
.pg-cfg__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  min-height: 0;
  overflow: hidden;
}
.pg-cfg__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.pg-cfg__table-wrap {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.pg-cfg__table {
  height: 100%;
}
.pg-cfg__table-wrap :deep(.arco-table-container) {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.pg-cfg__table-wrap :deep(.arco-table-body) {
  flex: 1;
  min-height: 0;
}
.pg-cfg__group-wrap {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.pg-cfg__group-meta {
  font-size: 13px;
  color: var(--color-text-3);
}
.pg-cfg__ellipsis {
  display: inline-block;
  max-width: 130px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
.pg-cfg__pagination {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.pg-cfg__total {
  font-size: 14px;
  color: var(--color-text-1);
  white-space: nowrap;
  margin-right: auto;
}
.pg-cfg__modal-tip {
  font-size: 13px;
  color: var(--color-text-2);
  margin-bottom: 12px;
}
.pg-cfg__warn {
  margin-bottom: 12px;
}
.pg-cfg__upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px 0;
}
.pg-cfg__upload-text {
  font-size: 13px;
  color: var(--color-text-2);
}
</style>
