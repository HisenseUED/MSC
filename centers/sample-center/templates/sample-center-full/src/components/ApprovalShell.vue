<script setup lang="ts">
/**
 * 审批页模板外壳（独立审批页复用）
 * 固定部分：白底页头（返回 + 标题 + 状态 + 全屏/打印/传阅 + 提交人信息）→ 灰底 + 白卡
 *   白卡①：节点步骤条 + 默认插槽（中间业务内容，各页自定义）
 *   白卡②：审批流程区（QuotaApprovalProcess，处理区完全沿用模板）
 * 左侧悬浮「快速审批」书签。
 * 节点流转 / 状态由 useApproval（data/approval.ts）驱动。
 */
import { onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import { IconEdit, IconLeft, IconPrinter, IconSend, IconFullscreen, IconFullscreenExit } from '@arco-iconbox/vue-pangea-mobile';
import QuotaApprovalProcess, { type SubmitPayload } from '@/pages/QuotaApply/QuotaApprovalProcess.vue';
import type { Approval } from '@/data/approval';

const props = defineProps<{
  title: string;
  approval: Approval;
  applicant: string;
  org: string;
  submitTime: string;
  no: string;
}>();
const router = useRouter();
const A = props.approval;

function back() {
  if (window.history.length > 1) router.back();
  else router.push('/');
}
function onSubmit(p: SubmitPayload) {
  const msg = A.submit(p.action, p.comment, p.rejectTo);
  if (msg) Message[A.state.value.finished && p.action !== 'approve' ? 'warning' : 'success'](msg);
}
function onOrigin(action: 'urge' | 'revoke') {
  if (action === 'urge') return Message.success('已催办（演示）');
  Message.success('已撤回（演示）');
}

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

const isFullscreen = ref(false);
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') isFullscreen.value = false;
}
watch(isFullscreen, (on) => {
  if (on) document.addEventListener('keydown', onKeydown);
  else document.removeEventListener('keydown', onKeydown);
});
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));
</script>

<template>
  <Teleport to="body" :disabled="!isFullscreen">
    <div class="pg-approval" :class="{ 'is-fullscreen': isFullscreen }">
      <div class="pg-approval__header">
        <div class="pg-approval__head-row">
          <div class="pg-approval__title-wrap">
            <button class="pg-approval__back" type="button" aria-label="返回" @click="back"><IconLeft /></button>
            <h2 class="pg-approval__title">{{ title }}</h2>
            <a-tag :color="A.state.value.tagColor">{{ A.state.value.statusText }}</a-tag>
            <a-tag v-if="!A.state.value.finished" color="arcoblue">当前节点：{{ A.currentNode.value }}</a-tag>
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
          <a-avatar :size="24">{{ applicant.charAt(0) }}</a-avatar>
          <span class="pg-approval__applicant">{{ applicant }}</span>
          <span class="pg-approval__dept">{{ org }}</span>
          <span class="pg-approval__divider" aria-hidden="true"></span>
          <span class="pg-approval__submit">提交于 {{ submitTime }}</span>
          <span class="pg-approval__divider" aria-hidden="true"></span>
          <span class="pg-approval__submit">单据编号 {{ no }}</span>
        </div>
      </div>

      <div class="pg-approval__body">
        <button class="pg-approval__quick" type="button" aria-label="快速审批" @click="processRef?.focusComment()">
          <IconEdit />
          <span class="pg-approval__quick-text">快速审批</span>
        </button>
        <div class="pg-approval__main">
          <section class="pg-approval__card">
            <a-steps class="pg-approval__steps" :current="A.state.value.stepCurrent" small>
              <a-step v-for="n in A.steps" :key="n">{{ n }}</a-step>
            </a-steps>
            <slot />
          </section>
          <QuotaApprovalProcess
            ref="processRef"
            :records="A.records.value"
            :next-node="A.nextNode.value"
            :current-handler="A.currentHandler.value"
            :actionable="!A.state.value.finished"
            default-comment="同意"
            :reject-options="A.rejectOptions.value"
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
.pg-approval { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.pg-approval.is-fullscreen { position: fixed; inset: 0; z-index: 1000; height: 100vh; background: var(--color-fill-2); }
.pg-approval__header { flex-shrink: 0; padding: 20px 24px 16px; background: var(--color-bg-1); border-bottom: 1px solid var(--color-border-2); }
.pg-approval__head-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.pg-approval__title-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; }
.pg-approval__back { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: none; border-radius: var(--border-radius-medium); background: none; font-size: 16px; color: var(--color-text-2); cursor: pointer; }
.pg-approval__back:hover { background: var(--color-fill-2); }
.pg-approval__title { margin: 0; font-size: 20px; font-weight: 600; line-height: 28px; color: var(--color-text-1); overflow-wrap: anywhere; }
.pg-approval__desc { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 14px; line-height: 22px; flex-wrap: wrap; }
.pg-approval__applicant { color: var(--color-text-1); }
.pg-approval__dept, .pg-approval__submit { color: var(--color-text-3); }
.pg-approval__divider { width: 1px; height: 14px; background: var(--color-border-3); }
.pg-approval__body { position: relative; flex: 1; min-height: 0; overflow-y: auto; padding: 12px 24px 24px; background: var(--color-fill-2); }
.pg-approval__main { display: flex; flex-direction: column; gap: 12px; }
.pg-approval__card { background: var(--color-bg-1); border-radius: var(--border-radius-large); padding: 16px; }
.pg-approval__steps { margin-bottom: 20px; }
.pg-approval__field { display: flex; align-items: center; gap: 8px; }
.pg-approval__field-label { flex-shrink: 0; font-size: 14px; line-height: 22px; color: var(--color-text-2); }
.pg-approval__field-label em { margin-right: 4px; font-style: normal; color: rgb(var(--danger-6)); }
.pg-approval__field-tip { margin-top: 16px; }
.pg-approval__quick { position: sticky; top: 0; float: left; margin-left: -16px; margin-right: 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; width: 32px; padding: 8px 6px 12px; font-size: 14px; color: var(--color-white); background: rgb(var(--primary-6)); border: none; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), 50% 100%, 0 calc(100% - 8px)); border-radius: var(--border-radius-small) var(--border-radius-small) 0 0; cursor: pointer; z-index: 1; }
.pg-approval__quick:hover { background: rgb(var(--primary-5)); }
.pg-approval__quick-text { writing-mode: vertical-rl; letter-spacing: 2px; line-height: 1; }
@media (max-width: 992px) {
  .pg-approval__quick { position: static; float: none; margin: 0 0 12px; width: auto; flex-direction: row; justify-content: center; padding: 8px 16px; clip-path: none; border-radius: var(--border-radius-medium); }
  .pg-approval__quick-text { writing-mode: horizontal-tb; letter-spacing: normal; }
}
</style>
