<script setup lang="ts">
/**
 * 新建 / 编辑集成模式页
 * ------------------------------------------------------------------
 * 套用「分组表单页」：五个折叠分区（基础信息/系统配置/SAP过账/SAP策略/LOMS接口）
 * + 右侧锚点导航。含系统配置联动置灰、SAP策略选择弹窗(1000)、LOMS接口表格。数据 mock。
 */
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Message, Modal } from '@arco-design/web-vue';
import { IconLeft, IconPlus, IconDelete, IconSearch, IconRefresh, IconDragDotVertical } from '@arco-iconbox/vue-pangea-mobile';
import {
  MOCK_MODES, MOCK_STRATEGY_POOL, MOCK_INTERFACE_POOL,
  TMS_OPTIONS, WMS_OPTIONS, TMS_WMS_OPTIONS, WMS_SAP_OPTIONS,
  SAP_OUTBOUND_OPTIONS, SAP_RECEIPT_OPTIONS, SAP_RETURN_OPTIONS, SALES_ORG_OPTIONS,
  type SapStrategy, type LomsInterface,
} from '@/mock/integration';

const router = useRouter();
const route = useRoute();

const editId = computed(() => (route.params.id as string) || '');
const isEdit = computed(() => !!editId.value);
const pageTitle = computed(() => (isEdit.value ? '编辑集成模式' : '新建集成模式'));

const scrollContainer = ref<HTMLElement>();
const formRef = ref();
const dirty = ref(false);
const dense = ref(false);

// ====== 表单模型 ======
const form = reactive({
  code: '' as string | undefined,
  name: '',
  desc: '',
  deletable: undefined as boolean | undefined,
  tms: undefined as string | undefined,
  wms: undefined as string | undefined,
  tmsWms: undefined as string | undefined,
  wmsSap: undefined as string | undefined,
  sapOutbound: undefined as string | undefined,
  sapReceipt: undefined as string | undefined,
  sapReturn: undefined as string | undefined,
});
const strategies = ref<SapStrategy[]>([]);
const interfaces = ref<LomsInterface[]>([]);

// 模式标识可选项：未被占用的 A~Z（编辑态锁定当前值）
const usedCodes = computed(() => MOCK_MODES.map((m) => m.code));
const codeOptions = computed(() => {
  const letters = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
  return letters.filter((l) => !usedCodes.value.includes(l) || l === form.code).map((l) => ({ value: l, label: l }));
});

onMounted(() => {
  if (isEdit.value) {
    const m = MOCK_MODES.find((x) => x.id === editId.value);
    if (m) {
      Object.assign(form, {
        code: m.code, name: m.name, desc: m.desc, deletable: m.deletable,
        tms: m.tms, wms: m.wms, tmsWms: m.tmsWms, wmsSap: m.wmsSap,
        sapOutbound: m.sapOutbound, sapReceipt: m.sapReceipt, sapReturn: m.sapReturn,
      });
      strategies.value = JSON.parse(JSON.stringify(m.strategies));
      interfaces.value = JSON.parse(JSON.stringify(m.interfaces));
    }
  } else {
    // 新建：后端返回的下一个可用字母
    form.code = codeOptions.value[0]?.value;
  }
  // 首帧赋值后再监听，避免初始化即标脏
  setTimeout(() => watchDirty(), 0);
});

let dirtyWatcherStarted = false;
function watchDirty() {
  if (dirtyWatcherStarted) return;
  dirtyWatcherStarted = true;
  watch([() => ({ ...form }), strategies, interfaces], () => { dirty.value = true; }, { deep: true });
}

// ====== 系统配置联动 ======
const tmsWmsDisabled = computed(() => form.tms === '无' || form.wms === '无/三方WMS');
const wmsSapDisabled = computed(() => form.wms === '无/三方WMS');
// 无需对接 仅在 TMS-WMS = 已对接 时可选
const wmsSapOptions = computed(() =>
  WMS_SAP_OPTIONS.map((v) => ({
    value: v, label: v,
    disabled: v === '无需对接' && form.tmsWms !== '已对接',
  })),
);
watch(() => form.tms, (v) => { if (v === '无') form.tmsWms = '未对接'; });
watch(() => form.wms, (v) => {
  if (v === '无/三方WMS') { form.tmsWms = '未对接'; form.wmsSap = '未对接'; }
});
watch(() => form.tmsWms, (v) => {
  if (v !== '已对接' && form.wmsSap === '无需对接') form.wmsSap = '未对接';
});
watch(() => form.wmsSap, (v) => {
  // WMS-SAP=已对接 时，SAP出库/退货过账推荐 Confirm（可手改）
  if (v === '已对接') {
    if (!form.sapOutbound) form.sapOutbound = 'CONFIRM';
    if (!form.sapReturn) form.sapReturn = 'CONFIRM';
  }
});

// ====== SAP 策略选择弹窗（1000，含表格） ======
const strategyModalVisible = ref(false);
const strategyFilter = reactive({ code: undefined as string | undefined, salesOrg: undefined as string | undefined });
const strategyChecked = ref<string[]>([]);
const strategyCodeOptions = computed(() => MOCK_STRATEGY_POOL.map((s) => ({ value: s.code, label: s.code })));
const relatedKeys = computed(() => strategies.value.map((s) => s.key));
const strategyPool = computed(() =>
  MOCK_STRATEGY_POOL
    .filter((s) => !strategyFilter.code || s.code === strategyFilter.code)
    .filter((s) => !strategyFilter.salesOrg || s.salesOrg === strategyFilter.salesOrg)
    .map((s) => ({ ...s, locked: relatedKeys.value.includes(s.key) })),
);
const strategyColumns = [
  { title: '策略编码', dataIndex: 'code' },
  { title: '策略名称', dataIndex: 'name' },
  { title: '销售组织', dataIndex: 'salesOrg' },
];
function openStrategyModal() {
  strategyFilter.code = undefined; strategyFilter.salesOrg = undefined;
  strategyChecked.value = [...relatedKeys.value];
  strategyModalVisible.value = true;
}
function confirmStrategy() {
  const toAdd = MOCK_STRATEGY_POOL.filter(
    (s) => strategyChecked.value.includes(s.key) && !relatedKeys.value.includes(s.key),
  );
  strategies.value.push(...toAdd.map((s) => ({ ...s, locked: false })));
  strategyModalVisible.value = false;
  if (toAdd.length) Message.success(`已关联 ${toAdd.length} 条 SAP 策略`);
}
function removeStrategy(row: SapStrategy) {
  const doRemove = () => {
    strategies.value = strategies.value.filter((s) => s.key !== row.key);
    Message.success('已移除该 SAP 策略关联');
  };
  const extra = isEdit.value ? '该模式已被逻辑仓使用，移除后将影响其 SAP 交互，' : '';
  Modal.confirm({
    title: '移除 SAP 策略',
    content: `${extra}确认移除该 SAP 策略关联？`,
    okText: '确定', cancelText: '取消',
    okButtonProps: { status: 'danger' },
    onOk: doRemove,
  });
}
const strategyMainColumns = [
  { title: '策略编码', dataIndex: 'code' },
  { title: '策略名称', dataIndex: 'name' },
  { title: '销售组织', dataIndex: 'salesOrg' },
  { title: '操作', slotName: 'op', width: 90 },
];

// ====== LOMS 接口 ======
const ifaceToAdd = ref<string | undefined>();
const ifaceOptions = computed(() =>
  MOCK_INTERFACE_POOL.map((it) => ({
    value: it.key,
    label: `${it.name} - ${it.desc}`,
    disabled: form.tms === '无' && it.category === 'tms',
  })),
);
function addInterface() {
  if (!ifaceToAdd.value) { Message.warning('请先选择接口'); return; }
  const picked = MOCK_INTERFACE_POOL.find((it) => it.key === ifaceToAdd.value);
  if (!picked) return;
  if (interfaces.value.some((it) => it.name === picked.name)) {
    Message.warning(`接口「${picked.name}」已关联`);
    return;
  }
  interfaces.value.push({ ...picked, seq: interfaces.value.length + 1 });
  ifaceToAdd.value = undefined;
}
function removeInterface(row: LomsInterface) {
  interfaces.value = interfaces.value.filter((it) => it.key !== row.key);
  interfaces.value.forEach((it, i) => (it.seq = i + 1));
}
const ifaceColumns = [
  { title: '序号', slotName: 'seq', width: 80 },
  { title: '接口名', dataIndex: 'name' },
  { title: '接口描述', dataIndex: 'desc' },
  { title: '操作', slotName: 'op', width: 90 },
];

// ====== 折叠分区 / 顶部操作 ======
const activeKeys = ref(['basic', 'system', 'sap', 'strategy', 'loms']);

function toggleDensity() { dense.value = !dense.value; Message.info(dense.value ? '已切换为紧凑布局' : '已切换为默认布局'); }

function handleBack() {
  if (dirty.value) {
    Modal.confirm({
      title: '离开确认',
      content: '当前有未保存的改动，确定离开当前页并返回集成模式管理列表页？',
      okText: '确定离开', cancelText: '取消',
      onOk: () => router.push('/integration-mode'),
    });
  } else {
    router.push('/integration-mode');
  }
}
function handleCancel() {
  Modal.confirm({
    title: '取消确认',
    content: '确定取消并返回集成模式管理列表页？未保存的内容将丢失。',
    okText: '确定', cancelText: '取消',
    onOk: () => router.push('/integration-mode'),
  });
}
function handleSubmit() {
  formRef.value?.validate((errors: Record<string, unknown> | undefined) => {
    if (errors) { Message.error('创建失败，请填写必填项后再次提交。'); return; }
    // 组合合法性
    if (form.tmsWms === '已对接' && (form.tms === '无' || form.wms === '无/三方WMS')) {
      Message.error('TMS-WMS 为"已对接"时，TMS 与 WMS 不能为"无"'); return;
    }
    const autoPosting = [form.sapOutbound, form.sapReceipt, form.sapReturn].includes('AUTO');
    const hasResultIface = interfaces.value.some((it) => it.category === 'result');
    if (autoPosting && !hasResultIface) {
      Message.error('已选择自动过账，请关联对应的结果回传接口'); return;
    }
    Modal.confirm({
      title: '提交确认',
      content: `确认${isEdit.value ? '保存' : '创建'}「模式${form.code} - ${form.name}」？${isEdit.value ? '' : '提交后默认为已停用状态，需在列表点击「启用」后生效。'}`,
      okText: '确定', cancelText: '取消',
      onOk: () => {
        dirty.value = false;
        Message.success(isEdit.value ? '保存成功' : '创建成功，模式已保存为「已停用」，请在列表启用');
        router.push('/integration-mode');
      },
    });
  });
}

const rules = {
  code: [{ required: true, message: '请选择模式标识' }],
  name: [{ required: true, message: '请输入模式名称' }, { maxLength: 50, message: '模式名称最多50字符' }],
  deletable: [{ required: true, message: '请选择是否可删除' }],
  tms: [{ required: true, message: '请选择TMS' }],
  wms: [{ required: true, message: '请选择WMS' }],
  tmsWms: [{ required: true, message: '请选择TMS-WMS' }],
  wmsSap: [{ required: true, message: '请选择WMS-SAP' }],
  sapOutbound: [{ required: true, message: '请选择SAP出库过账' }],
  sapReceipt: [{ required: true, message: '请选择SAP签收过账' }],
  sapReturn: [{ required: true, message: '请选择SAP退货过账' }],
};
</script>

<template>
  <div class="pg-mform" :class="{ 'is-dense': dense }">
    <!-- 顶部操作栏 -->
    <div class="pg-mform__header">
      <div class="pg-mform__header-left">
        <a-button type="text" @click="handleBack"><template #icon><IconLeft style="color: var(--color-text-1)" /></template></a-button>
        <h2 class="pg-mform__title">{{ pageTitle }}</h2>
      </div>
      <div class="pg-mform__header-right">
        <a-button @click="toggleDensity">自动布局</a-button>
        <a-button @click="handleCancel">取消</a-button>
        <a-button type="primary" @click="handleSubmit">提交</a-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="pg-mform__content">
      <div ref="scrollContainer" class="pg-mform__main pg-collapse-sections">
        <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" :size="dense ? 'small' : 'medium'">
          <a-collapse v-model:active-key="activeKeys" :bordered="false" expand-icon-position="left">
            <!-- 1. 基础信息 -->
            <a-collapse-item key="basic" header="基础信息" id="group-basic">
              <a-row :gutter="16">
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="code" label="模式标识">
                    <a-select v-model="form.code" placeholder="请选择" :options="codeOptions" :disabled="isEdit" />
                  </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="name" label="模式名称">
                    <a-input v-model="form.name" placeholder="请输入" :max-length="50" show-word-limit />
                  </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="deletable" label="是否可删除">
                    <a-radio-group v-model="form.deletable">
                      <a-radio :value="true">可删除</a-radio>
                      <a-radio :value="false">不可删除</a-radio>
                    </a-radio-group>
                  </a-form-item>
                </a-col>
                <a-col :span="24">
                  <a-form-item field="desc" label="模式描述">
                    <a-textarea v-model="form.desc" placeholder="请输入" :max-length="200" show-word-limit :auto-size="{ minRows: 2 }" />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-collapse-item>

            <!-- 2. 系统配置 -->
            <a-collapse-item key="system" header="系统配置" id="group-system">
              <a-row :gutter="16">
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="tms" label="TMS">
                    <a-select v-model="form.tms" placeholder="请选择" :options="TMS_OPTIONS" />
                  </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="wms" label="WMS">
                    <a-select v-model="form.wms" placeholder="请选择" :options="WMS_OPTIONS" />
                  </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="tmsWms" label="TMS-WMS">
                    <a-select v-model="form.tmsWms" placeholder="请选择" :options="TMS_WMS_OPTIONS" :disabled="tmsWmsDisabled" />
                  </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="wmsSap" label="WMS-SAP">
                    <a-tooltip :disabled="form.tmsWms === '已对接'" content='WMS-SAP 选择"无需对接"需先将 TMS-WMS 设为"已对接"'>
                      <a-select v-model="form.wmsSap" placeholder="请选择" :options="wmsSapOptions" :disabled="wmsSapDisabled" />
                    </a-tooltip>
                  </a-form-item>
                </a-col>
              </a-row>
            </a-collapse-item>

            <!-- 3. SAP过账 -->
            <a-collapse-item key="sap" header="SAP过账" id="group-sap">
              <a-row :gutter="16">
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="sapOutbound" label="SAP出库过账">
                    <a-select v-model="form.sapOutbound" placeholder="请选择" :options="SAP_OUTBOUND_OPTIONS" />
                  </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="sapReceipt" label="SAP签收过账">
                    <a-select v-model="form.sapReceipt" placeholder="请选择" :options="SAP_RECEIPT_OPTIONS" />
                  </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12" :lg="8">
                  <a-form-item field="sapReturn" label="SAP退货过账">
                    <a-select v-model="form.sapReturn" placeholder="请选择" :options="SAP_RETURN_OPTIONS" />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-collapse-item>

            <!-- 4. SAP策略 -->
            <a-collapse-item key="strategy" header="SAP策略" id="group-strategy">
              <div class="pg-mform__sub-bar">
                <a-button type="outline" size="small" @click="openStrategyModal"><template #icon><IconPlus /></template>选择SAP策略</a-button>
              </div>
              <a-table :columns="strategyMainColumns" :data="strategies" :pagination="false" row-key="key"
                :bordered="{ wrapper: true }" size="medium">
                <template #op="{ record }"><a-link status="danger" @click="removeStrategy(record)">删除</a-link></template>
                <template #empty><a-empty description="暂无关联策略，点击「选择SAP策略」添加" /></template>
              </a-table>
            </a-collapse-item>

            <!-- 5. LOMS接口 -->
            <a-collapse-item key="loms" header="LOMS接口" id="group-loms">
              <div class="pg-mform__sub-bar">
                <a-select v-model="ifaceToAdd" placeholder="请选择接口（接口编号 - 接口名称）" allow-search allow-clear
                  :options="ifaceOptions" style="width: 360px" />
                <a-button type="outline" size="small" @click="addInterface"><template #icon><IconPlus /></template>添加</a-button>
              </div>
              <a-table :columns="ifaceColumns" :data="interfaces" :pagination="false" row-key="key"
                :bordered="{ wrapper: true }" size="medium">
                <template #seq="{ record }">
                  <span class="pg-mform__seq"><IconDragDotVertical class="pg-mform__drag" />{{ record.seq }}</span>
                </template>
                <template #op="{ record }"><a-link status="danger" @click="removeInterface(record)">删除</a-link></template>
                <template #empty><a-empty description="暂无关联接口，选择接口后点击「添加」" /></template>
              </a-table>
            </a-collapse-item>
          </a-collapse>
        </a-form>
      </div>

      <!-- 右侧锚点 -->
      <div class="pg-mform__anchor">
        <a-anchor :scroll-container="scrollContainer" :bounds="20" :change-hash="false">
          <a-anchor-link href="#group-basic" title="基础信息" />
          <a-anchor-link href="#group-system" title="系统配置" />
          <a-anchor-link href="#group-sap" title="SAP过账" />
          <a-anchor-link href="#group-strategy" title="SAP策略" />
          <a-anchor-link href="#group-loms" title="LOMS接口" />
        </a-anchor>
      </div>
    </div>

    <!-- 选择SAP策略弹窗（1000，含表格） -->
    <a-modal v-model:visible="strategyModalVisible" :width="1000" title="选择SAP策略" title-align="start" unmount-on-close
      :body-style="{ maxHeight: '70vh', overflowY: 'auto' }" @ok="confirmStrategy">
      <div class="pg-mform__modal-filter">
        <a-select v-model="strategyFilter.code" placeholder="策略编码" allow-search allow-clear size="small"
          :options="strategyCodeOptions" style="width: 180px" />
        <a-select v-model="strategyFilter.salesOrg" placeholder="销售组织" allow-search allow-clear size="small"
          :options="SALES_ORG_OPTIONS" style="width: 160px" />
        <a-button type="primary" size="small"><template #icon><IconSearch /></template>查询</a-button>
        <a-button size="small" @click="() => { strategyFilter.code = undefined; strategyFilter.salesOrg = undefined; }">
          <template #icon><IconRefresh /></template>重置
        </a-button>
      </div>
      <a-table :columns="strategyColumns" :data="strategyPool" row-key="key"
        :row-selection="{ type: 'checkbox', showCheckedAll: true }"
        v-model:selected-keys="strategyChecked"
        :pagination="{ pageSize: 10 }" :bordered="{ wrapper: true }" size="medium" />
      <p class="pg-mform__modal-note">已关联的策略默认勾选且不可取消（如需移除请在主表操作）。</p>
    </a-modal>
  </div>
</template>

<style scoped>
.pg-mform {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}
.pg-mform__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
  flex-shrink: 0;
  background: var(--color-bg-1);
}
.pg-mform__header-left {
  display: flex;
  align-items: center;
  gap: 4px;
}
.pg-mform__title {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-1);
  margin: 0;
  line-height: 28px;
}
.pg-mform__header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-mform__content {
  flex: 1;
  display: flex;
  gap: 24px;
  padding: 24px;
  min-height: 0;
  overflow: hidden;
}
.pg-mform__main {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
}
.pg-mform__sub-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.pg-mform__seq {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.pg-mform__drag {
  color: var(--color-text-3);
  cursor: grab;
}
.pg-mform__anchor {
  width: 150px;
  flex-shrink: 0;
}
.pg-mform__modal-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.pg-mform__modal-note {
  margin: 12px 0 0;
  font-size: 12px;
  color: var(--color-text-3);
}
@media (max-width: 992px) {
  .pg-mform__anchor {
    display: none;
  }
}
</style>
