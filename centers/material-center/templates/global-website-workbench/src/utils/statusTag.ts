/**
 * 状态 → Arco Tag 颜色（与 BoardShell 的状态 tag 规范一致，按语义关键字判定）
 *   进行中类 = 蓝（arcoblue） · 已完成/通过类 = 绿（green） · 已结束/未开始/草稿类 = 灰（gray） · 警示/驳回类 = 橙（orange）
 */
export function statusColor(value: string): string {
  const v = String(value ?? '');
  if (!v) return 'gray';
  // 警示类（优先级最高）：超时 / 异常 / 驳回 / 失败 / 逾期 / 警告
  if (/超时|逾期|异常|驳回|失败|警告|告警|不通过/.test(v)) return 'orange';
  // 未发生 / 草稿类：未开始 / 暂存 / 草稿 / 未认购 / 未上样 / 未盘点
  if (/^未|暂存|草稿/.test(v)) return 'gray';
  // 已完成类：完成 / 通过 / 成功 / 已审批 / 已审核 / 已认购 / 已上样 / 已盘点 / 已签收 / 结案
  if (/完成|通过|成功|已审核|已审批|已认购|已上样|已盘点|已签收|结案|已处理|已上线/.test(v)) return 'green';
  // 已结束类：结束 / 关闭 / 取消 / 作废 / 终止 / 撤回
  if (/结束|关闭|取消|作废|终止|撤回|废止/.test(v)) return 'gray';
  // 进行中类：进行中 / 审批中 / 处理中 / 已提交 / 已开始 / 待…
  return 'arcoblue';
}
