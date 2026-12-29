<script setup lang="ts">
/**
 * 售后操作弹窗集合：审核（同意/拒绝/改为仅退款）、关闭售后单、Make Decision
 * 列表页与详情页共用，通过 ref 调用 openAudit / openClose / openDecision
 */
import { ref, reactive, computed } from 'vue';
import { Message } from '@arco-design/web-vue';
import {
  ROUTE_LIBRARY,
  decisionRoutes,
  routeChecks,
  cancelScope,
  refundCeiling,
  auditSubmit,
  closeSubmit,
  decisionSubmit,
  canAudit,
  canClose,
  canDecide,
  type AfterSale,
  type RouteKey,
} from '@/data/store';
import { canCustomer, canOrder } from '@/stores/role';
import FieldGrid from '@/components/FieldGrid.vue';

const emit = defineEmits<{ (e: 'changed', o: AfterSale): void }>();
const target = ref<AfterSale | null>(null);

// ===== 审核 =====
type AuditKind = '同意申请' | '拒绝申请' | '仅退款';
const auditVisible = ref(false);
const auditKind = ref<AuditKind>('同意申请');
const auditFormRef = ref();
const auditForm = reactive({ action: '', remark: '' });
const auditRules = computed(() => ({
  remark: auditKind.value === '拒绝申请' ? [{ required: true, message: '请填写拒绝备注' }] : [],
}));
const auditTitle = computed(() => (auditKind.value === '仅退款' ? '改为仅退款' : auditKind.value));
const auditAction = computed(() => (auditKind.value === '仅退款' ? '改为仅退款并同意' : auditKind.value));
const auditAlert = computed(() =>
  auditKind.value === '拒绝申请'
    ? '客服拒绝仅更新 MSC 状态；拒绝备注仅在 MSC 内部留痕，平台无需回传。'
    : auditKind.value === '仅退款'
      ? '只调整 MSC 售后类型并直接进入待决策；后续 Make Decision 仅可选择改为仅退款并填写金额。'
      : '同意后进入待决策，由订单管理岗执行 Make Decision。',
);
function openAudit(o: AfterSale, kind: AuditKind) {
  if (!canAudit(o, canCustomer())) return Message.warning('当前权限或状态不可审核');
  if (kind === '仅退款' && o.type !== '退货退款') return Message.warning('仅退货退款申请可改为仅退款');
  target.value = o;
  auditKind.value = kind;
  auditForm.remark = '';
  auditVisible.value = true;
}
async function submitAudit() {
  const o = target.value!;
  if (await auditFormRef.value?.validate()) return false;
  const remark = auditForm.remark.trim();
  auditSubmit(o, auditKind.value, remark);
  Message.success(auditKind.value === '拒绝申请' ? '已拒绝；平台无需回传' : auditKind.value === '仅退款' ? '已改为仅退款，下一步由订单管理岗填写金额并决策' : '售后操作已记录');
  emit('changed', o);
  return true;
}

// ===== 关闭 =====
const closeVisible = ref(false);
const closeFormRef = ref();
const closeForm = reactive({ reason: '' });
const closeRules = { reason: [{ required: true, message: '请填写关闭原因备注' }] };
const closeRole = computed(() => (canCustomer() ? '客服岗' : '订单管理岗'));
function openClose(o: AfterSale) {
  if (!canClose(o, canCustomer() || canOrder())) return Message.warning('当前权限或状态不可关闭');
  target.value = o;
  closeForm.reason = '';
  closeVisible.value = true;
}
async function submitClose() {
  if (await closeFormRef.value?.validate()) return false;
  closeSubmit(target.value!, closeRole.value, closeForm.reason.trim());
  Message.success('售后单已关闭');
  emit('changed', target.value!);
  return true;
}

// ===== Make Decision =====
const mkVisible = ref(false);
const mkFormRef = ref();
const amountRules = [
  { required: true, message: '请输入退款金额' },
  { validator: (v: unknown, cb: (e?: string) => void) => (Number(v) > 0 ? cb() : cb('退款金额须大于 0')) },
];
const routes = ref<(typeof ROUTE_LIBRARY)[RouteKey][]>([]);
const sel = ref<RouteKey | ''>('');
const ctx = reactive({ cancelMode: 'ORDER' as 'ORDER' | 'LINES', selectedLines: [] as string[], amount: 0 as number, lineAmounts: {} as Record<string, number> });
const route = computed(() => (sel.value ? ROUTE_LIBRARY[sel.value] : null));
const scope = computed(() => (target.value ? cancelScope(target.value) : null));
const checks = computed(() => (target.value && sel.value ? routeChecks(target.value, sel.value, ctx) : []));
const multiLine = computed(() => (target.value?.items.length ?? 0) > 1);
const hintFields = computed(() => {
  const o = target.value;
  if (!o) return [];
  const ship = o.forward ? (o.forward.lines.some((l) => l.packages.length) ? '存在' : '不存在') : '待同步';
  const third = o.changedToRefund ? { label: '申请来源', value: '客服已改为仅退款' } : o.type === '仅退款' ? { label: '申请来源', value: '平台原生仅退款' } : { label: '正向发货单', value: ship };
  return [
    { label: '当前售后处理状态', value: o.state },
    { label: '售后类型', value: o.type },
    third,
  ];
});
function openDecision(o: AfterSale) {
  if (!canDecide(o, canOrder())) return Message.warning('当前权限或状态不可决策');
  target.value = o;
  routes.value = decisionRoutes(o);
  sel.value = routes.value[0].code;
  ctx.cancelMode = 'ORDER';
  ctx.selectedLines = [];
  ctx.amount = 0;
  ctx.lineAmounts = {};
  mkVisible.value = true;
}
function routeDisabled(code: RouteKey) {
  return code === 'ROUTE_CANCEL' && !!scope.value && !scope.value.available;
}
function onRouteChange() {
  ctx.cancelMode = 'ORDER';
  ctx.selectedLines = [];
}
async function submitDecision() {
  const o = target.value!;
  if (!sel.value || (await mkFormRef.value?.validate())) return false;
  const failed = checks.value.find((c) => !c.ok);
  if (failed) {
    Message.error(failed.message);
    return false;
  }
  decisionSubmit(o, sel.value, { ...ctx, selectedLines: [...ctx.selectedLines] });
  Message.success(o.state === '已关闭' ? '拒收复核通过，售后单已关闭' : '决策已提交，进入执行中');
  emit('changed', o);
  return true;
}

defineExpose({ openAudit, openClose, openDecision });
</script>

<template>
  <!-- 审核 -->
  <a-modal v-model:visible="auditVisible" :title="auditTitle" :width="520" modal-class="pg-modal" title-align="start" align-center ok-text="确认提交" :on-before-ok="submitAudit">
    <a-alert class="pg-modal-alert">{{ auditAlert }}</a-alert>
    <a-form ref="auditFormRef" :model="auditForm" :rules="auditRules" layout="vertical">
      <a-form-item label="处理结论" required>
        <a-input :model-value="auditAction" readonly />
      </a-form-item>
      <a-form-item field="remark" :label="auditKind === '拒绝申请' ? '拒绝备注' : '处理说明'" :required="auditKind === '拒绝申请'">
        <a-textarea v-model="auditForm.remark" :max-length="200" show-word-limit :auto-size="{ minRows: 3, maxRows: 6 }" placeholder="请输入备注" />
      </a-form-item>
    </a-form>
  </a-modal>

  <!-- 关闭 -->
  <a-modal v-model:visible="closeVisible" title="关闭售后单" :width="520" modal-class="pg-modal" title-align="start" align-center ok-text="确认关闭" :on-before-ok="submitClose">
    <a-alert class="pg-modal-alert">将由{{ closeRole }}关闭本售后单，必填原因；后续消息和节点回传不会改变已关闭状态。</a-alert>
    <a-form ref="closeFormRef" :model="closeForm" :rules="closeRules" layout="vertical">
      <a-form-item field="reason" label="关闭原因备注">
        <a-textarea v-model="closeForm.reason" :max-length="200" show-word-limit :auto-size="{ minRows: 4, maxRows: 6 }" placeholder="例如：已拒收、撤回售后" />
      </a-form-item>
    </a-form>
  </a-modal>

  <!-- Make Decision -->
  <a-modal v-model:visible="mkVisible" :width="720" modal-class="pg-modal pg-modal--sub" title-align="start" align-center :body-style="{ maxHeight: 'calc(100vh - 240px)', overflow: 'auto' }" :on-before-ok="submitDecision">
    <template #title>
      <div class="pg-dlg__head">
        <span>Make Decision</span>
        <span v-if="target" class="pg-dlg__sub">{{ target.id }} · {{ target.type }} · 整张售后单仅选择一条路线</span>
      </div>
    </template>
    <template v-if="target">
      <FieldGrid :items="hintFields" />
      <a-form ref="mkFormRef" :model="ctx" layout="vertical">
        <!-- ① 决策路线 -->
        <section class="pg-dlg__section pg-dlg__section--first">
          <a-row :gutter="24">
            <a-col :span="8">
              <a-form-item label="决策枚举" required>
                <a-select v-model="sel" @change="onRouteChange">
                  <a-option v-for="r in routes" :key="r.code" :value="r.code" :disabled="routeDisabled(r.code)">
                    {{ r.name }}{{ routeDisabled(r.code) ? '（当前数据不满足）' : '' }}
                  </a-option>
                </a-select>
              </a-form-item>
            </a-col>
            <template v-if="sel === 'ROUTE_CHANGE_REFUND'">
              <a-col v-for="it in target.items" :key="it.line" :span="8">
                <a-form-item
                  :field="multiLine ? `lineAmounts.${it.line}` : 'amount'"
                  :label="multiLine ? `退款金额（SGD）· ${it.name}` : '退款金额（SGD）'"
                  :rules="amountRules"
                >
                  <a-input-number v-if="multiLine" v-model="ctx.lineAmounts[it.line]" :min="0" :precision="2" placeholder="请输入本次退款金额" style="width: 100%" />
                  <a-input-number v-else v-model="ctx.amount" :min="0" :precision="2" placeholder="请输入本次退款金额" style="width: 100%" />
                </a-form-item>
              </a-col>
            </template>
          </a-row>
        </section>

      </a-form>
    </template>
  </a-modal>
</template>

<style scoped>
.pg-dlg__alert {
  margin-bottom: 12px;
}
.pg-dlg__head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}
.pg-dlg__sub {
  font-size: 12px;
  line-height: 20px;
  font-weight: 400;
  color: var(--color-text-3);
}
/* 分段：与表单页一致，16px 标题 + 分段分割线 */
.pg-dlg__section {
  margin-top: 8px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border-2);
}
.pg-dlg__section--first {
  margin-top: 0;
  padding-top: 0;
  border-top: none;
}
.pg-dlg__title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--color-text-1);
}
.pg-dlg__lines {
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
}
.pg-dlg__muted {
  color: var(--color-text-3);
  font-size: 12px;
}
</style>
