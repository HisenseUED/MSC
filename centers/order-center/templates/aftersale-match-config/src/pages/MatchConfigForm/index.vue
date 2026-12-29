<script setup lang="ts">
/**
 * 新建匹配配置（基础表单页 · 带子表单变体）
 * ------------------------------------------------------------------
 * 结构：顶部操作栏（返回 + 标题 + 返回/保存并新建）+ 垂直表单内容区，
 * 内容区自上而下三段：基础信息 / 规则明细（可编辑子表单）/ 规则属性（跟随选中规则）。
 * 数据为前端 mock；开发交付时把 handleSubmit 与下拉选项替换为接口。
 */
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Message, Modal, type TableData } from '@arco-design/web-vue';
import { IconLeft, IconPlus } from '@arco-iconbox/vue-pangea-mobile';

const router = useRouter();
const pageTitle = '新建匹配配置';
const LIST_PATH = '/match-rule';

// ====== 下拉选项（mock） ======
const salesOrgOptions = [
  { value: '8640', label: '8640-哥伦比亚销售公司' },
  { value: '8650', label: '8650-墨西哥销售公司' },
  { value: '8660', label: '8660-智利销售公司' },
];
const orderCategoryOptions = [
  { value: 'retail', label: '零售订单' },
  { value: 'wholesale', label: '批发订单' },
  { value: 'ecommerce', label: '电商订单' },
];
const afterSaleTypeOptions = [
  { value: 'return_refund', label: '售后退货退款' },
  { value: 'refund_only', label: '售后仅退款' },
];
const algorithmOptions = [
  { value: 'quantity_first', label: '数量优先匹配', desc: '按剩余可退数量从少到多排序，优先命中可退数量刚好满足申请数量的发货单。' },
  { value: 'fifo', label: '先进先出（FIFO）', desc: '按正向发货单出库时间从早到晚排序，优先消耗最早的可退数量。' },
  { value: 'lifo', label: '后进先出（LIFO）', desc: '按正向发货单出库时间从晚到早排序，优先消耗最近一次发货的可退数量。' },
];
const successActionOptions = [
  { value: 'auto_bind', label: '自动绑定' },
  { value: 'manual_confirm', label: '人工确认后绑定' },
];
const failActionOptions = [
  { value: 'next_rule', label: '继续下一条规则' },
  { value: 'stop', label: '终止匹配' },
  { value: 'manual', label: '转人工处理' },
];

// ====== 基础信息 ======
interface BaseForm {
  name: string;
  code: string;
  salesOrg?: string;
  validRange: string[];
  orderCategory?: string;
  afterSaleTypes: string[];
  enabled: boolean;
  description: string;
}

const createBaseForm = (): BaseForm => ({
  name: '',
  code: 'ASM.8640.001',
  salesOrg: '8640',
  validRange: ['2026-10-11', '2027-10-10'],
  orderCategory: 'retail',
  afterSaleTypes: ['return_refund', 'refund_only'],
  enabled: true,
  description: '',
});

const baseFormRef = ref();
const baseForm = reactive<BaseForm>(createBaseForm());

const baseRules = {
  name: [{ required: true, message: '请输入配置名称' }],
  code: [{ required: true, message: '请输入配置编码' }],
  salesOrg: [{ required: true, message: '请选择销售组织' }],
  validRange: [{ required: true, type: 'array' as const, minLength: 2, message: '请选择规则有效期' }],
  orderCategory: [{ required: true, message: '请选择适用订单大类' }],
  afterSaleTypes: [{ required: true, type: 'array' as const, minLength: 1, message: '请至少选择一种售后类型' }],
};

// ====== 规则明细（可编辑子表单） ======
interface RuleRow {
  key: string;
  method: string;
  description: string;
  enabled: boolean;
  algorithm?: string;
  successAction?: string;
  failAction?: string;
}

let ruleSeq = 0;
const createDefaultRules = (): RuleRow[] => [
  {
    key: String(++ruleSeq),
    method: '数量优先匹配',
    description: '优先找剩余可退数量刚好小于等于售后申请数量的发货单',
    enabled: true,
    algorithm: 'quantity_first',
    successAction: 'auto_bind',
    failAction: 'next_rule',
  },
  {
    key: String(++ruleSeq),
    method: 'FIFO 先进先出',
    description: '按正向发货单的出库时间升序排序，先消耗最早的剩余可退数量去抵扣售后数量，用完再取下一笔',
    enabled: true,
    algorithm: 'fifo',
    successAction: 'auto_bind',
    failAction: 'next_rule',
  },
  {
    key: String(++ruleSeq),
    method: 'LIFO 后进先出',
    description: '按正向发货单的出库时间倒序排序，优先用最近一笔发货单的剩余可退数量，用完再取下一笔',
    enabled: false,
    algorithm: 'lifo',
    successAction: 'auto_bind',
    failAction: 'next_rule',
  },
];

const ruleRows = ref<RuleRow[]>(createDefaultRules());
const selectedKey = ref<string | undefined>(ruleRows.value[0]?.key);

const ruleColumns = [
  { title: '优先级', slotName: 'priority', width: 80 },
  { title: '匹配方式', slotName: 'method', width: 220 },
  { title: '匹配规则', slotName: 'description', ellipsis: true, tooltip: true, dataIndex: 'description' },
  { title: '启用', slotName: 'enabled', width: 80 },
  { title: '操作', slotName: 'actions', width: 80, align: 'center' as const },
];

const selectedRule = computed(() => ruleRows.value.find((r) => r.key === selectedKey.value));
const selectedIndex = computed(() => ruleRows.value.findIndex((r) => r.key === selectedKey.value));
const selectedAlgorithmDesc = computed(
  () => algorithmOptions.find((o) => o.value === selectedRule.value?.algorithm)?.desc ?? '',
);

function rowClass(record: TableData) {
  return [
    record.key === selectedKey.value ? 'is-selected' : '',
    record.enabled ? '' : 'is-disabled',
  ].join(' ');
}

function onRowClick(record: TableData) {
  selectedKey.value = (record as RuleRow).key;
}

function onRuleDragChange(data: TableData[]) {
  ruleRows.value = data as RuleRow[];
}

function addRule() {
  const row: RuleRow = {
    key: String(++ruleSeq),
    method: '',
    description: '请在下方规则属性中选择匹配算法',
    enabled: true,
    algorithm: undefined,
    successAction: 'auto_bind',
    failAction: 'next_rule',
  };
  ruleRows.value.push(row);
  selectedKey.value = row.key;
}

function removeRule(key: string) {
  const idx = ruleRows.value.findIndex((r) => r.key === key);
  if (idx < 0) return;
  ruleRows.value.splice(idx, 1);
  if (selectedKey.value === key) {
    const next = ruleRows.value[idx] ?? ruleRows.value[idx - 1];
    selectedKey.value = next?.key;
  }
}

function onAlgorithmChange(value: unknown) {
  const rule = selectedRule.value;
  const opt = algorithmOptions.find((o) => o.value === value);
  if (rule && opt) rule.description = opt.desc;
}

// ====== 规则属性（绑定当前选中规则） ======
const attrFormRef = ref();
const attrRules = {
  algorithm: [{ required: true, message: '请选择匹配算法' }],
  successAction: [{ required: true, message: '请选择匹配成功动作' }],
  failAction: [{ required: true, message: '请选择匹配失败动作' }],
};

// ====== 脏检查 ======
const initialSnapshot = ref(JSON.stringify({ baseForm, ruleRows: ruleRows.value }));
const isDirty = computed(
  () => JSON.stringify({ baseForm, ruleRows: ruleRows.value }) !== initialSnapshot.value,
);

// ====== 提交 / 返回 ======
const submitting = ref(false);

async function handleSubmit() {
  const baseErrors = await baseFormRef.value?.validate();
  if (baseErrors) return;

  if (!ruleRows.value.some((r) => r.enabled)) {
    Message.warning('请至少启用一条匹配规则');
    return;
  }
  const emptyMethod = ruleRows.value.find((r) => !r.method.trim());
  if (emptyMethod) {
    selectedKey.value = emptyMethod.key;
    Message.warning('请填写匹配方式');
    return;
  }
  const incomplete = ruleRows.value.find((r) => !r.algorithm || !r.successAction || !r.failAction);
  if (incomplete) {
    selectedKey.value = incomplete.key;
    setTimeout(() => attrFormRef.value?.validate(), 0);
    Message.warning(`请完善「${incomplete.method}」的规则属性`);
    return;
  }

  submitting.value = true;
  // TODO: 交付时替换为接口请求
  setTimeout(() => {
    submitting.value = false;
    Message.success('保存成功，可继续新建');
    resetAll();
  }, 400);
}

function resetAll() {
  Object.assign(baseForm, createBaseForm());
  baseFormRef.value?.clearValidate();
  ruleRows.value = createDefaultRules();
  selectedKey.value = ruleRows.value[0]?.key;
  initialSnapshot.value = JSON.stringify({ baseForm, ruleRows: ruleRows.value });
}

function handleBack() {
  if (!isDirty.value) {
    router.push(LIST_PATH);
    return;
  }
  Modal.confirm({
    title: '放弃当前编辑？',
    content: '已填写的内容不会保存。',
    okText: '放弃',
    cancelText: '继续编辑',
    modalClass: 'pg-modal',
    onOk: () => router.push(LIST_PATH),
  });
}
</script>

<template>
  <div class="pg-form-page">
    <!-- 顶部操作栏 -->
    <div class="pg-form-page__header">
      <div class="pg-form-page__header-left">
        <a-button type="text" class="pg-form-page__back-btn" aria-label="返回" @click="handleBack">
          <template #icon>
            <IconLeft style="color: var(--color-text-1)" />
          </template>
        </a-button>
        <h2 class="pg-form-page__title">{{ pageTitle }}</h2>
      </div>
      <div class="pg-form-page__header-right">
        <a-button @click="handleBack">取消</a-button>
        <a-button type="primary" :loading="submitting" @click="handleSubmit">保存并新建</a-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="pg-form-page__content">
      <!-- ① 基础信息 -->
      <section class="pg-form-section">
        <h3 class="pg-form-section__title">基础信息</h3>
        <a-form ref="baseFormRef" :model="baseForm" :rules="baseRules" layout="vertical">
          <a-row :gutter="24">
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="name" label="配置名称">
                <a-input
                  v-model="baseForm.name"
                  placeholder="例：哥伦比亚售后订单匹配发货单策略"
                  :max-length="50"
                  allow-clear
                />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="code" label="配置编码">
                <a-input v-model="baseForm.code" placeholder="请输入" />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="salesOrg" label="销售组织">
                <a-select v-model="baseForm.salesOrg" placeholder="请选择" :options="salesOrgOptions" allow-search />
              </a-form-item>
            </a-col>

            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="validRange" label="规则有效期">
                <a-range-picker
                  v-model="baseForm.validRange"
                  format="YYYY/MM/DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="orderCategory" label="适用订单大类">
                <a-select v-model="baseForm.orderCategory" placeholder="请选择" :options="orderCategoryOptions" />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="afterSaleTypes" label="适用售后类型">
                <a-checkbox-group v-model="baseForm.afterSaleTypes" :options="afterSaleTypeOptions" />
              </a-form-item>
            </a-col>

            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="enabled" label="状态">
                <a-switch v-model="baseForm.enabled" />
                <span class="pg-form-switch-text">{{ baseForm.enabled ? '启用' : '停用' }}</span>
              </a-form-item>
            </a-col>

            <a-col :span="24">
              <a-form-item field="description" label="描述">
                <a-textarea
                  v-model="baseForm.description"
                  placeholder="例：该策略适用于售后单与正向SO/DN的匹配优先级"
                  :max-length="200"
                  show-word-limit
                  :auto-size="{ minRows: 3, maxRows: 6 }"
                />
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </section>

      <!-- ② 规则明细 -->
      <section class="pg-form-section">
        <h3 class="pg-form-section__title">规则明细</h3>
        <a-alert class="pg-form-section__tip">
          规则按优先级从上到下执行，命中即停止；点击行可在下方编辑该规则属性，拖动行首把手可调整顺序。
        </a-alert>
        <a-table
          class="pg-rule-table"
          :columns="ruleColumns"
          :data="ruleRows"
          :pagination="false"
          row-key="key"
          :bordered="{ wrapper: true }"
          size="medium"
          :draggable="{ type: 'handle', width: 40 }"
          :row-class="rowClass"
          @row-click="onRowClick"
          @change="onRuleDragChange"
        >
          <template #priority="{ rowIndex }">{{ rowIndex + 1 }}</template>
          <template #method="{ record }">
            <a-input v-model="record.method" placeholder="请输入匹配方式" :max-length="20" @click.stop />
          </template>
          <template #enabled="{ record }">
            <span @click.stop>
              <a-switch v-model="record.enabled" size="small" />
            </span>
          </template>
          <template #actions="{ record }">
            <a-button type="text" status="danger" size="small" @click.stop="removeRule(record.key)">删除</a-button>
          </template>
          <template #empty>
            <a-empty description="暂无匹配规则，请添加" />
          </template>
        </a-table>
        <a-button class="pg-rule-add" @click="addRule">
          <template #icon><IconPlus /></template>
          添加规则
        </a-button>
      </section>

      <!-- ③ 规则属性 -->
      <section class="pg-form-section">
        <h3 class="pg-form-section__title">
          规则属性
          <span v-if="selectedRule" class="pg-form-section__sub">
            · 优先级 {{ selectedIndex + 1 }}
            {{ selectedRule.method ? `「${selectedRule.method}」` : '' }}
          </span>
        </h3>
        <a-form
          v-if="selectedRule"
          :key="selectedRule.key"
          ref="attrFormRef"
          :model="selectedRule"
          :rules="attrRules"
          layout="vertical"
        >
          <a-row :gutter="24">
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="algorithm" label="匹配算法" :extra="selectedAlgorithmDesc">
                <a-select
                  v-model="selectedRule.algorithm"
                  placeholder="请选择"
                  :options="algorithmOptions"
                  @change="onAlgorithmChange"
                />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="successAction" label="匹配成功动作">
                <a-select v-model="selectedRule.successAction" placeholder="请选择" :options="successActionOptions" />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="8">
              <a-form-item field="failAction" label="匹配失败动作">
                <a-select v-model="selectedRule.failAction" placeholder="请选择" :options="failActionOptions" />
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
        <a-empty v-else description="请先在规则明细中添加或选择一条规则" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.pg-form-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-1);
}

/* 顶部操作栏 */
.pg-form-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
  flex-shrink: 0;
  background: var(--color-bg-1);
}

.pg-form-page__header-left {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pg-form-page__back-btn {
  padding: 0;
}

.pg-form-page__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
}

.pg-form-page__header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 内容区 */
.pg-form-page__content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

/* 分段（上下排布） */
.pg-form-section + .pg-form-section {
  margin-top: 8px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border-2);
}

.pg-form-section__title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--color-text-1);
}

.pg-form-section__sub {
  font-size: 14px;
  font-weight: 400;
  color: var(--color-text-3);
}

.pg-form-section__tip {
  margin-bottom: 12px;
}

.pg-form-switch-text {
  margin-left: 8px;
  color: var(--color-text-2);
}

/* 规则明细表 */
.pg-rule-table :deep(.arco-table-tr) {
  cursor: pointer;
}

.pg-rule-table :deep(.arco-table-tr.is-selected .arco-table-td) {
  background: var(--color-primary-light-1);
}

.pg-rule-table :deep(.arco-table-tr.is-disabled .arco-table-td) {
  color: var(--color-text-4);
}

.pg-rule-add {
  margin-top: 8px;
  margin-bottom: 24px;
}
</style>
