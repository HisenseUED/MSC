/**
 * 需求流程动作（移植自《海外官网.html》的 confirmT1 / submitT1Feedback / … / submitT2Publish）
 * 只改内存里的 reactive 需求单；每个动作自动写入「时间 + 动作 + 结果状态」流转记录。
 */
import { t } from '@/i18n';
import { Message } from '@arco-design/web-vue';
import { countryByCode, t1Countries, type Attachment, type RoleKey, type T1Row, type T2Row } from '@/data/mock';

export const nowStr = (): string => `2026-11-10 ${new Date().toTimeString().slice(0, 5)}`;
const countRound = (list: { type: string }[], type: string) => list.filter((x) => x.type === type).length;

/* ───────────── 全球派发（T1） ───────────── */
/** 区域负责人确认素材正确 / 运营确认修改内容 */
export function confirmT1(f: T1Row, role: RoleKey) {
  const isOps = role === 'ops';
  f.status = 'confirmed';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: isOps ? '总部运营人确认修改内容，状态变更为已确认待上线' : '区域负责人确认素材正确，状态变更为已确认待上线' });
  Message.success(isOps ? t('已确认修改，可进行上线发布') : t('已确认素材正确，流程流转至总部运营人'));
}

export function submitT1Feedback(f: T1Row, text: string, files: Attachment[]) {
  const round = countRound(f.feedbacks, '意见反馈') + 1;
  f.feedbacks.push({ round, role: `区域负责人 · ${t1Countries(f)[0]?.m ?? countryByCode(f.c).m}`, type: '意见反馈', text: text || '（仅提交附件）', attachments: files, time: nowStr() });
  f.status = 'modify';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: `区域负责人提交第 ${round} 轮意见反馈，状态变更为待修改` });
  Message.success(t('意见反馈已提交，已通知总部运营人'));
}

export function submitT1Fix(f: T1Row, url: string, text: string, files: Attachment[]) {
  const round = countRound(f.feedbacks, '意见反馈');
  f.feedbacks.push({ round: round || 1, role: `总部运营人 · ${f.opsName || '刘扬'}`, type: '修改反馈', text: text || '已完成修改并更新预览链接', url, attachments: files, time: nowStr() });
  f.status = 'second';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '总部运营人提交修改反馈，状态变更为已修改待确认' });
  Message.success(t('修改反馈已提交，等待区域二次确认'));
}

export function submitT1Publish(f: T1Row, date: string, link: string, shot: string) {
  f.online = { date, link, shot };
  f.status = 'online';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '总部运营人提交上线信息，状态变更为已上线（工作台保留 2 周）' });
  Message.success(t('已上线，全球派发流程闭环'));
}

/** 再次发送：延期审批截止日期，状态变更为延期待确认 */
export function resendT1(f: T1Row, date: string) {
  f.extendDeadline = date;
  f.deadline = date;
  f.status = 'extended';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: `总部发起人再次发送，延期审批截止至 ${date}` });
}

/** 关闭需求：状态变更为废止 */
export function closeT1(f: T1Row) {
  f.status = 'abolished';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '总部发起人关闭需求，状态变更为废止' });
  Message.info(t('需求已关闭，状态变更为废止'));
}

/* ───────────── 区域提交（T2） ───────────── */
export function submitT2Preview(f: T2Row, urls: string[], files: Attachment[]) {
  urls.forEach((u) => f.previews.push({ url: u, time: nowStr() }));
  if (files.length) f.reviewFiles = (f.reviewFiles || []).concat(files.map((x) => ({ name: x.name, time: nowStr() })));
  f.status = 'review';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: `总部运营人提交 ${urls.length} 条效果预览，状态变更为待区域审核` });
  Message.success(t('已提交审核，等待区域负责人确认'));
}

export function confirmT2(f: T2Row) {
  f.status = 'confirmed';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '区域负责人确认，状态变更为待上线' });
  Message.success(t('已确认，等待总部运营人发布上线'));
}

/** 意见反馈（区域）/ 资料补充要求（运营） */
export function submitT2Feedback(f: T2Row, role: RoleKey, text: string, files: Attachment[]) {
  const isOps = role === 'ops';
  const round = isOps ? f.feedbacks.length + 1 : countRound(f.feedbacks, '意见反馈') + 1;
  f.feedbacks.push({
    round,
    role: isOps ? `总部运营人 · ${f.opsName}` : `区域负责人 · ${f.manager}`,
    type: isOps ? '资料补充要求' : '意见反馈',
    text: text || '（仅提交附件）',
    attachments: files,
    time: nowStr(),
  });
  f.status = isOps ? 'supplement' : 'modify';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: isOps ? '总部运营人提交意见，告知区域需补充资料，状态变更为待补充资料' : '区域负责人提交意见反馈，状态变更为待运营修改' });
  Message.success(isOps ? t('已通知区域补交材料，状态：待补充资料') : t('意见反馈已提交，状态：待运营修改'));
}

export function submitT2Supplement(f: T2Row, text: string, files: Attachment[]) {
  f.feedbacks.push({ round: f.feedbacks.length + 1, role: `区域负责人 · ${f.manager}`, type: '补充资料', text: text || '（仅提交附件）', attachments: files, time: nowStr() });
  if (files.length) f.attachments = (f.attachments || []).concat(files);
  f.status = 'wait';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '区域负责人提交补充资料，状态变更为待运营确认' });
  Message.success(t('补充资料已提交，等待总部运营确认'));
}

export function submitT2Reject(f: T2Row, text: string) {
  const round = countRound(f.feedbacks, '意见反馈') || 1;
  f.feedbacks.push({ round, role: `总部运营人 · ${f.opsName}`, type: '驳回', text, attachments: [], time: nowStr() });
  f.status = 'rejected';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '总部运营人驳回需求，状态变更为已驳回' });
  Message.success(t('需求已驳回，区域负责人可修改后重新提交'));
}

export function resubmitT2(f: T2Row) {
  f.status = 'wait';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '区域负责人按驳回原因修改后重新提交，状态变更为待运营确认' });
  Message.success(t('已重新提交，等待总部运营确认'));
}

export function submitT2Fix(f: T2Row, url: string, text: string) {
  const round = countRound(f.feedbacks, '意见反馈') || 1;
  f.feedbacks.push({ round, role: `总部运营人 · ${f.opsName}`, type: '修改反馈', text: text || '已按意见修改并更新预览', url, attachments: [], time: nowStr() });
  f.previews.push({ url, time: nowStr() });
  f.status = 'review';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '总部运营人提交修改反馈，状态变更为待区域审核' });
  Message.success(t('修改反馈已提交，等待区域重新审核'));
}

export function submitT2Publish(f: T2Row, date: string, link: string, shot: string) {
  f.online = { date, link, shot };
  f.status = 'online';
  f.updatedAt = nowStr();
  f.logs.push({ t: nowStr(), a: '总部运营人发布上线，状态变更为已上线（工作台保留 2 周）' });
  Message.success(t('已上线，区域提交流程闭环'));
}
