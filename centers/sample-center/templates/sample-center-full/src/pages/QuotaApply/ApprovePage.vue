<script setup lang="ts">
/**
 * 增加样机额度池审批（整页）
 * 结构按「审批详情页」模板：白底页头（标题 + 状态 + 全屏/打印/传阅 + 提交人信息）→ 灰底 + 白卡分区
 *   白卡①：节点进度 + 申请详情（内容按原型：字段权限随节点变化、核定合计金额逐级带入）
 *   白卡②：审批流程区（QuotaApprovalProcess，流程处理区完全沿用模板）
 * 左侧悬浮「快速审批」书签，点击滚动到处理意见并聚焦。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { Message } from '@arco-design/web-vue';
import {
  IconEdit,
  IconLeft,
  IconPrinter,
  IconSend,
  IconFullscreen,
  IconFullscreenExit,
} from '@arco-iconbox/vue-pangea-mobile';
import QuotaFormBody from './QuotaFormBody.vue';
import QuotaApprovalProcess, { type ApprovalRecord, type SubmitPayload } from './QuotaApprovalProcess.vue';
import {
  APPLICANT,
  FLOW_NODES,
  FULL_EDIT_NODE,
  deepClone,
  fmtMoney,
  jumpToNode,
  rejectToNode,
  submitApproval,
  withdrawApply,
  type QuotaApply,
} from '@/data/quota';

const props = defineProps<{ order: QuotaApply }>();
const emit = defineEmits<{ (e: 'done'): void; (e: 'back'): void }>();

const idx = computed(() => props.order.nodeIndex);
const node = computed(() => FLOW_NODES[idx.value]);
const editAll = computed(() => idx.value === FULL_EDIT_NODE);

// ====== 本地编辑副本 + 快照（用于生成「修改了什么」）======
const form = ref<QuotaApply>(deepClone(props.order));
const snapshot = ref<QuotaApply>(deepClone(props.order));
watch(idx, () => {
  form.value = deepClone(props.order);
  snapshot.value = deepClone(props.order);
});

const FIELD_LABELS: [keyof QuotaApply, string, boolean][] = [
  ['theme', '主题', false],
  ['applyType', '是否生成上样任务', false],
  ['accountCompany', '记账公司', false],
  ['period', '期间', false],
  ['material', '物料组', false],
  ['quotaType', '额度类型', false],
  ['start', '开始铺借账期', false],
  ['end', '结束铺借账期', false],
  ['merchant', '商家名称', false],
  ['credit', '信用控制范围', false],
  ['applyAmt', '申请铺借额度（元）', true],
  ['scene', '出样场景', false],
  ['sceneDesc', '出样说明', false],
  ['detailNote', '样机情况说明', false],
];
const DETAIL_LABELS: [string, string, boolean][] = [
  ['model', '上样型号', false],
  ['storeCode', '门店编码', false],
  ['storeName', '门店名称', false],
  ['area', '展台面积（平米）', false],
  ['exist', '现有样机数量（台）', false],
  ['qty', '数量', false],
  ['unit', '单台金额（元）', true],
  ['note', '上样说明', false],
];
function collectChanges(): string[] {
  const out: string[] = [];
  const a = snapshot.value as any;
  const b = form.value as any;
  FIELD_LABELS.forEach(([k, label, money]) => {
    if (a[k] === b[k]) return;
    out.push(money ? `修改金额：${label}：${fmtMoney(b[k])}` : `修改字段：${label}：${b[k] ?? ''}`);
  });
  form.value.details.forEach((d, i) => {
    const o = snapshot.value.details[i] as any;
    if (!o) return;
    const dd = d as any;
    const model = d.model || o.model;
    DETAIL_LABELS.forEach(([k, label, money]) => {
      if (o[k] === dd[k]) return;
      out.push(money ? `修改金额：上样型号 ${model}，${label}：${fmtMoney(dd[k])}` : `修改字段：上样型号 ${model}，${label}：${dd[k] ?? ''}`);
    });
    if (o.approved !== dd.approved) out.push(`修改金额：上样型号 ${model}，核定合计金额：${fmtMoney(dd.approved)}`);
  });
  return out;
}

// ====== 审批记录（内容按原型：7 个节点逐行）======
const records = computed<ApprovalRecord[]>(() =>
  FLOW_NODES.map((n, i) => {
    const r = props.order.records[i];
    if (r) return { key: n.key, time: r.time, node: n.name, operator: r.operator, action: r.action, comment: r.opinion, changes: r.changes ?? [], state: r.action === '驳回' ? 'reject' : 'done' };
    if (i === idx.value && props.order.status === 'review')
      return { key: n.key, time: '—', node: n.name, operator: n.name, action: '待审批', comment: '', state: 'pending' };
    return { key: n.key, time: '—', node: n.name, operator: n.name, action: '待流转', comment: '', state: 'waiting' };
  }),
);
const nextFlow = computed(() => FLOW_NODES[idx.value + 1]?.name ?? '流程结束');
const currentUser = computed(() => `当前用户（${node.value.name}）`);
const rejectOptions = computed(() => [
  { value: 'start', label: '发起节点' },
  ...FLOW_NODES.slice(0, idx.value).map((n, i) => ({ value: String(i), label: n.name })),
]);

// ====== 提交 ======
function onSubmit(p: SubmitPayload) {
  if (p.action === 'approve') {
    const r = submitApproval(props.order.no, 'pass', p.comment, collectChanges(), form.value);
    if (r === 'passed') {
      Message.success('审批通过，申请单已生效');
      emit('done');
    } else {
      Message.success(`已通过，流转至「${FLOW_NODES[idx.value].name}」`);
    }
  } else if (p.action === 'refuse') {
    submitApproval(props.order.no, 'reject', p.comment, collectChanges(), form.value);
    Message.warning('已不通过，申请单状态变更为「已驳回」');
    emit('done');
  } else if (p.action === 'reject') {
    if (p.rejectTo === 'start') {
      submitApproval(props.order.no, 'reject', p.comment, [], undefined);
      Message.warning('已驳回至发起节点，申请单状态变更为「已驳回」');
      emit('done');
    } else {
      const t = Number(p.rejectTo);
      rejectToNode(props.order.no, t);
      Message.warning(`已驳回至「${FLOW_NODES[t].name}」`);
    }
  } else {
    const label: Record<string, string> = { transfer: '转办', communicate: '沟通', countersign: '加签' };
    Message.success(`已提交：${label[p.action]}（演示，选人为占位入口）`);
  }
}
function onOrigin(action: 'urge' | 'revoke') {
  if (action === 'urge') return Message.success('已催办（演示）');
  withdrawApply(props.order.no);
  Message.success('已撤回');
  emit('done');
}

// ====== 页头操作 ======
const circulateVisible = ref(false);
const circulateTargets = ref<string[]>([]);
const circulateCandidates = ['张益达', '吴迪', '李鹏', '赵鹏', '周家福', '李敏', '孙铭阳'];
function openCirculate() {
  circulateTargets.value = [];
  circulateVisible.value = true;
}
function circulateOk() {
  Message.success(`已传阅给 ${circulateTargets.value.join('、')}（演示）`);
  circulateVisible.value = false;
}
const processRef = ref<{ focusComment: () => void }>();

// ====== 全屏 ======
const isFullscreen = ref(false);
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') isFullscreen.value = false;
}
watch(isFullscreen, (on) => {
  if (on) document.addEventListener('keydown', onKeydown);
  else document.removeEventListener('keydown', onKeydown);
});
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));

// ====== 演示：节点预览条 ======
function preview(i: number) {
  if (i !== idx.value) jumpToNode(props.order.no, i);
}
</script>

<template>
  <Teleport to="body" :disabled="!isFullscreen">
    <div class="pg-approval" :class="{ 'is-fullscreen': isFullscreen }">
      <!-- 页头 -->
      <div class="pg-approval__header">
        <div class="pg-approval__head-row">
          <div class="pg-approval__title-wrap">
            <button class="pg-approval__back" type="button" aria-label="返回" @click="emit('back')"><IconLeft /></button>
            <h2 class="pg-approval__title">增加样机额度池审批</h2>
            <a-tag color="arcoblue">审批中</a-tag>
            <a-tag color="arcoblue">当前节点：{{ node.name }}审批</a-tag>
          </div>
          <a-space :size="8">
            <a-button size="small" @click="isFullscreen = !isFullscreen">
              <template #icon><IconFullscreenExit v-if="isFullscreen" /><IconFullscreen v-else /></template>
              {{ isFullscreen ? '退出全屏' : '全屏' }}
            </a-button>
            <a-button size="small" @click="Message.info('打印（演示）')"><template #icon><IconPrinter /></template>打印</a-button>
            <a-button size="small" @click="openCirculate"><template #icon><IconSend /></template>传阅</a-button>
          </a-space>
        </div>
        <div class="pg-approval__desc">
          <a-avatar :size="24">{{ order.applicant.charAt(0) }}</a-avatar>
          <span class="pg-approval__applicant">{{ order.applicant }}</span>
          <span class="pg-approval__dept">{{ APPLICANT.org }} · {{ APPLICANT.dept.split(' | ')[0] }}</span>
          <span class="pg-approval__divider" aria-hidden="true"></span>
          <span class="pg-approval__submit">提交于 {{ order.applyDate }}</span>
          <span class="pg-approval__divider" aria-hidden="true"></span>
          <span class="pg-approval__submit">单据编号 {{ order.no }}</span>
        </div>
      </div>

      <!-- 内容区：灰底 + 白卡 -->
      <div class="pg-approval__body">
        <button class="pg-approval__quick" type="button" aria-label="快速审批" @click="processRef?.focusComment()">
          <IconEdit />
          <span class="pg-approval__quick-text">快速审批</span>
        </button>
        <div class="pg-approval__main">
          <div class="pg-approval__preview">
            <b>审批节点页面预览（演示用）：</b>
            <a-radio-group type="button" size="small" :model-value="idx" @change="(v: any) => preview(Number(v))">
              <a-radio v-for="(n, i) in FLOW_NODES" :key="n.key" :value="i">{{ n.name }}</a-radio>
            </a-radio-group>
          </div>

          <section class="pg-approval__card">
            <a-steps class="pg-approval__steps" :current="idx + 1" small>
              <a-step v-for="n in FLOW_NODES" :key="n.key">{{ n.name }}</a-step>
            </a-steps>
            <QuotaFormBody :model="form" mode="approve" :edit-all="editAll" approved-editable />
          </section>

          <QuotaApprovalProcess
            ref="processRef"
            :records="records"
            :next-node="nextFlow"
            :current-handler="currentUser"
            :default-comment="node.comment"
            :reject-options="rejectOptions"
            @submit="onSubmit"
            @origin="onOrigin"
          />
        </div>
      </div>

      <a-modal
        v-model:visible="circulateVisible"
        title="传阅"
        title-align="start"
        :width="520"
        modal-class="pg-modal"
        align-center
        ok-text="确定"
        cancel-text="取消"
        :ok-button-props="{ disabled: circulateTargets.length === 0 }"
        @ok="circulateOk"
      >
        <div class="pg-approval__field">
          <span class="pg-approval__field-label"><em aria-hidden="true">*</em>传阅对象</span>
          <a-select v-model="circulateTargets" multiple allow-clear :max-tag-count="3" placeholder="请选择">
            <a-option v-for="n in circulateCandidates" :key="n" :value="n">{{ n }}</a-option>
          </a-select>
        </div>
        <a-alert type="info" class="pg-approval__field-tip">系统会通过「邮件」告知传阅对象</a-alert>
      </a-modal>
    </div>
  </Teleport>
</template>

<style scoped>
.pg-approval {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.pg-approval.is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 1000;
  height: 100vh;
  background: var(--color-fill-2);
}
.pg-approval__header {
  flex-shrink: 0;
  padding: 20px 24px 16px;
  background: var(--color-bg-1);
  border-bottom: 1px solid var(--color-border-2);
}
.pg-approval__head-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.pg-approval__title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
/* 返回箭头：与表单页统一（32×32、无底色无边框，悬停 fill-2 圆角底） */
.pg-approval__back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: var(--border-radius-medium);
  background: none;
  font-size: 16px;
  color: var(--color-text-2);
  cursor: pointer;
}
.pg-approval__back:hover {
  background: var(--color-fill-2);
}
.pg-approval__title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
  overflow-wrap: anywhere;
}
.pg-approval__desc {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 14px;
  line-height: 22px;
  flex-wrap: wrap;
}
.pg-approval__applicant {
  color: var(--color-text-1);
}
.pg-approval__dept,
.pg-approval__submit {
  color: var(--color-text-3);
}
.pg-approval__divider {
  width: 1px;
  height: 14px;
  background: var(--color-border-3);
}
.pg-approval__body {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 24px 24px;
  background: var(--color-fill-2);
}
.pg-approval__main {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pg-approval__card {
  background: var(--color-bg-1);
  border-radius: var(--border-radius-large);
  padding: 16px;
}
.pg-approval__preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 8px 12px;
  border: 1px dashed var(--color-border-3);
  border-radius: var(--border-radius-medium);
  background: var(--color-bg-1);
  font-size: 13px;
  color: var(--color-text-2);
}
.pg-approval__steps {
  margin-bottom: 20px;
}
.pg-approval__field {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pg-approval__field-label {
  flex-shrink: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}
.pg-approval__field-label em {
  margin-right: 4px;
  font-style: normal;
  color: rgb(var(--danger-6));
}
.pg-approval__field-tip {
  margin-top: 16px;
}
.pg-approval__quick {
  position: sticky;
  top: 0;
  float: left;
  margin-left: -16px;
  margin-right: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 32px;
  padding: 8px 6px 12px;
  font-size: 14px;
  color: var(--color-white);
  background: rgb(var(--primary-6));
  border: none;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), 50% 100%, 0 calc(100% - 8px));
  border-radius: var(--border-radius-small) var(--border-radius-small) 0 0;
  cursor: pointer;
  z-index: 1;
}
.pg-approval__quick:hover {
  background: rgb(var(--primary-5));
}
.pg-approval__quick-text {
  writing-mode: vertical-rl;
  letter-spacing: 2px;
  line-height: 1;
}
@media (max-width: 992px) {
  .pg-approval__quick {
    position: static;
    float: none;
    margin: 0 0 12px;
    width: auto;
    flex-direction: row;
    justify-content: center;
    padding: 8px 16px;
    clip-path: none;
    border-radius: var(--border-radius-medium);
  }
  .pg-approval__quick-text {
    writing-mode: horizontal-tb;
    letter-spacing: normal;
  }
}
</style>
