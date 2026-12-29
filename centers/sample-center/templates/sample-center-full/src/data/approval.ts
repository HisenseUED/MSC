/** 独立审批页的流转状态（演示用，前端 mock）：steps 为步骤条节点，倒数第二个起为审批节点，最后一项为「结束」 */
import { computed, ref } from 'vue';
import type { ApprovalRecord } from '@/pages/QuotaApply/QuotaApprovalProcess.vue';

export interface ApprovalInit {
  /** 步骤条节点（含发起节点与结束） */
  steps: string[];
  /** 已完成的发起记录 */
  start: { node: string; operator: string; time: string; comment: string };
  /** 待审批节点名称（对应 steps[1]） */
  reviewer: string;
}
const now = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

export function useApproval(init: ApprovalInit) {
  const base: ApprovalRecord = { key: 'start', time: init.start.time, node: init.start.node, operator: init.start.operator, action: '提交', comment: init.start.comment, state: 'done' };
  const handled = ref<ApprovalRecord | null>(null);
  const status = ref<'review' | 'passed' | 'refused' | 'rejected'>('review');

  const records = computed<ApprovalRecord[]>(() => [
    base,
    handled.value ?? { key: 'review', time: '—', node: init.reviewer, operator: init.reviewer, action: '待审批', comment: '', state: 'pending' },
  ]);
  const state = computed(() => {
    const m = {
      review: { statusText: '审批中', tagColor: 'arcoblue', stepCurrent: 2, finished: false },
      passed: { statusText: '已通过', tagColor: 'green', stepCurrent: init.steps.length, finished: true },
      refused: { statusText: '不通过', tagColor: 'red', stepCurrent: 2, finished: true },
      rejected: { statusText: '已驳回', tagColor: 'orange', stepCurrent: 1, finished: true },
    };
    return m[status.value];
  });
  const actionLabel: Record<string, string> = { approve: '通过', refuse: '不通过', reject: '驳回' };
  const tip: Record<string, string> = { transfer: '转办', communicate: '沟通', countersign: '加签' };

  /** 返回要提示的文案 */
  function submit(action: string, comment: string, rejectTo?: string): string {
    if (!actionLabel[action]) return `已提交：${tip[action]}（演示，选人为占位入口）`;
    handled.value = {
      key: 'review',
      time: now(),
      node: init.reviewer,
      operator: init.reviewer,
      action: actionLabel[action],
      comment,
      state: action === 'approve' ? 'done' : 'reject',
    };
    if (action === 'approve') {
      status.value = 'passed';
      return '审批通过';
    }
    if (action === 'refuse') {
      status.value = 'refused';
      return '已不通过，单据状态变更为「不通过」';
    }
    status.value = 'rejected';
    return rejectTo === 'start' ? '已驳回至发起节点' : '已驳回';
  }
  return {
    steps: init.steps,
    records,
    state,
    submit,
    currentNode: computed(() => init.reviewer + '审批'),
    currentHandler: computed(() => `当前用户（${init.reviewer}）`),
    nextNode: computed(() => '流程结束'),
    rejectOptions: computed(() => [{ value: 'start', label: '发起节点' }]),
  };
}
export type Approval = ReturnType<typeof useApproval>;
