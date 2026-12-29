<script setup lang="ts">
/**
 * 铺借额度 · 新建 / 编辑（模板：录入页）
 * 规则（PRD 铺借额度维护）：
 * - 基本信息（新建 / 编辑一致）：客户名称 → 适用品线 → 所属销售组织（多选）→ 是否自动续期
 * - 客户只能选伞下分销商；编辑时客户不可改
 * - 同一客户同一品线只能一条；同一品线只能被一个运营商维护
 * - 到期日只能选今天以后，精确到天
 * - 关闭时若有欠款：提示将推送还款数据给信天翁
 * - 已逾期（待还款）的客户延长到期日 → 钱包恢复启用
 */
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { confirm, toast } from '@/utils/feedback';
import { MChipSheet, MDatePicker, MFooterBar, MPage, MSection, MSelectField, MTag } from '@/components/msc';
import { PRODUCT_LINES, TODAY, currentOperator, customers, daysBetween, formatMoney, nextId, nowText, store } from '@/data/store';
import { validateCreditLines } from '@/data/services';
import type { CreditLog } from '@/data/types';

const route = useRoute();
const router = useRouter();
const editing = computed(() => store.credits.find((c) => c.id === route.params.id));
const isEdit = computed(() => !!editing.value);

const form = reactive({
  customerCode: editing.value?.customerCode ?? '',
  productLines: [...(editing.value?.productLines ?? [])] as string[],
  limit: editing.value ? String(editing.value.limit) : '',
  dueDate: editing.value?.dueDate ?? '',
  enabled: editing.value?.enabled ?? true,
});

// 基本信息（新建 / 编辑一致）：客户名称 → 适用品线 → 所属销售组织（多选）→ 是否自动续期
const customer = computed(() => customers.find((c) => c.code === form.customerCode));
// 客户不按组织过滤；编辑时客户不可改
const allCustomerOptions = customers.map((c) => ({ text: c.name, value: c.code }));
// 所属销售组织多选：编辑时带出已保存的组织；新建选客户后默认带出该客户的组织
const salesOrgList = [...new Set(customers.map((c) => c.salesOrg))];
const initialOrgs = (): string[] => {
  const cur = editing.value;
  if (!cur) return [];
  return cur.salesOrgs?.length ? [...cur.salesOrgs] : cur.salesOrg ? cur.salesOrg.split('、') : [];
};
const salesOrgs = ref<string[]>(initialOrgs());
const showOrgs = ref(false);
watch(
  () => form.customerCode,
  (code) => {
    if (isEdit.value) return;
    const org = customers.find((c) => c.code === code)?.salesOrg;
    if (org && !salesOrgs.value.length) salesOrgs.value = [org];
  },
);
// 是否自动续期：编辑时带出已保存的值；历史数据未设置则为空，需补选
const autoRenew = ref(editing.value?.autoRenew === undefined ? '' : editing.value.autoRenew ? 'yes' : 'no');
const autoRenewOptions = [
  { text: '是', value: 'yes' },
  { text: '否', value: 'no' },
];

// 品线多选弹层
const showLines = ref(false);
const openLines = () => {
  showLines.value = true;
};

// 到期日弹层：最早明天
const showDate = ref(false);
const tomorrow = new Date(TODAY);
tomorrow.setDate(tomorrow.getDate() + 1);
const maxDate = new Date('2028-12-31');
const openDate = () => {
  showDate.value = true;
};

const lineError = computed(() => (form.customerCode && form.productLines.length ? validateCreditLines(form.customerCode, form.productLines, editing.value?.id) : ''));
const limitNum = computed(() => Number(form.limit));
const limitError = computed(() => {
  if (!form.limit) return '';
  if (Number.isNaN(limitNum.value) || limitNum.value <= 0) return '请输入大于 0 的金额';
  if (editing.value && limitNum.value < editing.value.used) return `不能低于已用额度 ${formatMoney(editing.value.used)}`;
  return '';
});
const dueError = computed(() => (form.dueDate && daysBetween(TODAY, form.dueDate) <= 0 ? '到期日只能选今天以后的日期' : ''));

const validate = () => {
  if (!form.customerCode) return '请选择客户名称';
  if (!form.productLines.length) return '请选择适用品线';
  if (lineError.value) return lineError.value;
  if (!salesOrgs.value.length) return '请选择所属销售组织';
  if (!autoRenew.value) return '请选择是否自动续期';
  if (!form.limit) return '请输入额度';
  if (limitError.value) return limitError.value;
  if (!form.dueDate) return '请选择额度到期日';
  if (dueError.value) return dueError.value;
  return '';
};

const save = async () => {
  const err = validate();
  if (err) return toast(err);

  const cur = editing.value;
  if (cur && cur.enabled && !form.enabled && cur.used > 0) {
    const ok = await confirm({
      title: '关闭铺借额度',
      message: `该客户仍有 ${formatMoney(cur.used)} 未还款，关闭后将把还款数据推送给信天翁，由分销商发起还款。`,
      confirmText: '确认关闭',
      danger: true,
    });
    if (!ok) return;
  }

  const changes: CreditLog['changes'] = [];
  if (cur) {
    if (cur.productLines.join('、') !== form.productLines.join('、')) changes.push({ field: '品线', from: cur.productLines.join('、'), to: form.productLines.join('、') });
    const curOrgs = cur.salesOrgs?.length ? cur.salesOrgs.join('、') : cur.salesOrg;
    if (curOrgs !== salesOrgs.value.join('、')) changes.push({ field: '所属销售组织', from: curOrgs, to: salesOrgs.value.join('、') });
    const renewText = (v?: boolean) => (v === undefined ? '未设置' : v ? '是' : '否');
    if (cur.autoRenew !== (autoRenew.value === 'yes')) changes.push({ field: '是否自动续期', from: renewText(cur.autoRenew), to: renewText(autoRenew.value === 'yes') });
    if (cur.limit !== limitNum.value) changes.push({ field: '额度', from: formatMoney(cur.limit), to: formatMoney(limitNum.value) });
    if (cur.dueDate !== form.dueDate) changes.push({ field: '到期日', from: cur.dueDate, to: form.dueDate });
    if (cur.enabled !== form.enabled) changes.push({ field: '状态', from: cur.enabled ? '开启' : '关闭', to: form.enabled ? '开启' : '关闭' });
    if (!changes.length) return toast('没有修改内容');

    const wasOverdue = cur.used > 0 && daysBetween(TODAY, cur.dueDate) < 0;
    Object.assign(cur, {
      productLines: [...form.productLines], salesOrg: salesOrgs.value.join('、'), salesOrgs: [...salesOrgs.value],
      autoRenew: autoRenew.value === 'yes', limit: limitNum.value, dueDate: form.dueDate, enabled: form.enabled,
    });
    store.creditLogs.unshift({
      id: nextId('lg'), creditId: cur.id, time: nowText(), operator: '张伟（运营商）',
      action: changes.some((c) => c.field === '状态') ? (form.enabled ? '开启' : '关闭') : '编辑', changes,
    });
    // 已逾期客户被延长有效期 → 钱包状态恢复为启用（PRD 铺借额度维护 · 功能描述 4）
    if (wasOverdue && daysBetween(TODAY, form.dueDate) > 0) toast.info('有效期已延长，该客户钱包恢复为启用');
  } else {
    const c = customer.value!;
    const id = nextId('cr');
    store.credits.unshift({
      id, creditNo: `PJ-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`, customerCode: c.code, customerName: c.name,
      salesOrg: salesOrgs.value.join('、'), salesOrgs: [...salesOrgs.value], autoRenew: autoRenew.value === 'yes',
      operatorCode: currentOperator.code, productLines: [...form.productLines], limit: limitNum.value,
      used: 0, openDate: TODAY, dueDate: form.dueDate, createdAt: TODAY, enabled: form.enabled,
    });
    store.creditLogs.unshift({
      id: nextId('lg'), creditId: id, time: nowText(), operator: '张伟（运营商）', action: '新建',
      changes: [{ field: '额度', to: formatMoney(limitNum.value) }, { field: '品线', to: form.productLines.join('、') }, { field: '到期日', to: form.dueDate }],
    });
  }
  toast.success('已保存');
  router.back();
};
</script>

<template>
  <MPage :title="isEdit ? '编辑铺借额度' : '新建铺借额度'">
    <MSection title="基本信息">
      <van-cell-group inset class="form-group">
        <MSelectField
          v-model="form.customerCode"
          label="客户名称"
          :options="allCustomerOptions"
          searchable
          search-placeholder="搜索客户名称"
          placeholder="请选择"
          required
          :disabled="isEdit"
        />
        <van-field
          label="适用品线"
          required
          readonly
          is-link
          :placeholder="form.productLines.length ? '' : '请选择（可多选）'"
          :error-message="lineError"
          @click="openLines"
        >
          <template v-if="form.productLines.length" #input>
            <div class="lines">
              <MTag v-for="p in form.productLines" :key="p" variant="weak">{{ p }}</MTag>
            </div>
          </template>
        </van-field>
        <van-field
          :model-value="salesOrgs.join('、')"
          label="所属销售组织"
          required
          readonly
          is-link
          placeholder="请选择（可多选）"
          @click="showOrgs = true"
        />
        <MSelectField v-model="autoRenew" label="是否自动续期" title="是否自动续期" :options="autoRenewOptions" placeholder="请选择" required />
      </van-cell-group>
    </MSection>

    <MSection title="额度信息">
      <van-cell-group inset class="form-group">
        <van-field
          v-model="form.limit"
          label="额度（元）"
          type="number"
          required
          placeholder="请输入额度"
          :error-message="limitError"
        />
        <van-field
          :model-value="form.dueDate"
          label="额度到期日"
          required
          readonly
          is-link
          placeholder="只能选今天以后"
          :error-message="dueError"
          @click="openDate"
        />
      </van-cell-group>
      <p class="form-tip">额度保存后即时生效；调整已有客户的额度将生成修改记录，可在「修改记录」中查看。</p>
    </MSection>

    <MChipSheet v-model:show="showOrgs" v-model="salesOrgs" title="选择所属销售组织" :options="salesOrgList" :cols="2" />

    <MChipSheet v-model:show="showLines" v-model="form.productLines" title="选择适用品线" :options="PRODUCT_LINES" />

    <MDatePicker v-model:show="showDate" v-model="form.dueDate" title="选择日期" :min-date="tomorrow" :max-date="maxDate" :default-date="tomorrow.toISOString().slice(0, 10)" />

    <template #footer>
      <MFooterBar>
        <van-button plain type="primary" @click="router.back()">取消</van-button>
        <van-button type="primary" @click="save">保存</van-button>
      </MFooterBar>
    </template>
  </MPage>
</template>

<style scoped>
.form-group {
  margin: 0;
  border-radius: var(--m-radius-card);
}

.lines {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  flex: 1;
  gap: 4px;
}

.form-tip {
  padding: 0 12px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
