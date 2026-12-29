import { reactive } from 'vue';
import type { RoleKey } from '@/data/mock';

/** 当前演示角色（原型「切换角色」）。区域负责人需再选具体负责人。 */
export const session = reactive<{ role: RoleKey; manager: string }>({
  role: 'initiator',
  manager: '陈嘉明',
});

/** 全球派发表单暂存草稿（原型：下次打开自动带出，发起人 / 发起日期沿用原暂存值） */
export interface T1Draft {
  initiator: string;
  date: string;
  savedAt: string;
  name: string;
  types: string[];
  sections: string[];
  range: string[];
  deadline: string;
  desc: string;
  fileNames: string[];
  senders: string[];
}
export const drafts = reactive<{ t1: T1Draft | null }>({ t1: null });

/** 提交全球派发后，回到工作台弹出的「发送确认」 */
export interface SendResult {
  parentId: string;
  seqText: string;
  groups: number;
  countries: number;
}
export const sendResult = reactive<{ value: SendResult | null }>({ value: null });
