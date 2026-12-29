/**
 * 演示数据（由《海外官网.html》原型的数据段直接导出为 seed.json，字段口径与原型一致）。
 * 需求单为 reactive：详情页的流程动作、新建需求都直接改这里，各页面自动联动。
 */
import { reactive } from 'vue';
import { t } from '@/i18n';
import seedRaw from './seed.json';

export type RoleKey = 'initiator' | 'owner' | 'ops' | 'regional';

export interface Site {
  u: string;
  l: string;
}
export interface Country {
  c: string;
  n: string;
  r: string;
  m: string;
  e: string;
  s: Site[];
}

export interface Attachment {
  name: string;
  size?: string;
  time?: string;
}
export interface Feedback {
  round?: number;
  role: string;
  type: string;
  text: string;
  url?: string;
  attachments: Attachment[];
  time: string;
}
export interface LogItem {
  t: string;
  a: string;
}
export interface OnlineInfo {
  date: string;
  link: string;
  shot: string;
}

/** 全球派发需求（T1） */
export interface T1Row {
  id: string;
  parentId: string;
  name: string;
  types: string[];
  sections: string[];
  codes: string[];
  c: string;
  launchStart: string;
  launchEnd: string;
  deadline: string;
  extendDeadline: string | null;
  status: string;
  priority: string;
  desc: string;
  attachments: Attachment[];
  feedbacks: Feedback[];
  online: OnlineInfo | null;
  initiator: string;
  opsName: string;
  createdAt: string;
  updatedAt: string;
  logs: LogItem[];
  /** 新建派发时的收件人快照（取自联系人汇总名单）；有值时国家/负责人/站点以它为准 */
  recipient?: { m: string; e: string; countries: Country[] };
}

/** 区域提交需求（T2） */
export interface T2Row {
  id: string;
  name: string;
  type: string;
  section: string;
  c: string;
  expectDate: string;
  offline: { date: string; longterm: boolean } | null;
  urls: string;
  desc: string;
  sites: string[];
  pages: { site: string; urls: string[] }[];
  previews: { url: string; time: string }[];
  reviewFiles?: Attachment[];
  attachments?: Attachment[];
  feedbacks: Feedback[];
  online: OnlineInfo | null;
  opsName: string;
  manager: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  logs: LogItem[];
}

interface Seed {
  COUNTRIES: Country[];
  t1s: T1Row[];
  t2s: T2Row[];
  MESSAGES: MessageItem[];
  T1_TYPES: string[];
  T1_SECTIONS: string[];
  T2_TYPES: string[];
  T2_SECTIONS: string[];
  REGION_ORDER: string[];
  t1Seq: number;
  t2Seq: number;
}
const seed = seedRaw as unknown as Seed;

/* ───────────── 基础枚举 ───────────── */
export const COUNTRIES: Country[] = seed.COUNTRIES;
export const MANAGERS: string[] = Array.from(new Set(COUNTRIES.map((c) => c.m)));
export const REGION_ORDER = seed.REGION_ORDER;
export const REGION_CODE: Record<string, string> = { 中南美: 'LATAM', 中东非: 'MEA', 亚洲: 'AS', 印度: 'IN' };
export const T1_TYPES = seed.T1_TYPES;
export const T1_SECTIONS = seed.T1_SECTIONS;
export const T2_TYPES = seed.T2_TYPES;
export const T2_SECTIONS = seed.T2_SECTIONS;

export const countryByCode = (code: string): Country => COUNTRIES.find((c) => c.c === code) as Country;

/* ───────────── 状态（展示用 StatusTag：颜色 + 文字双通道，颜色由文案语义决定） ───────────── */
export interface StatusMeta {
  label: string;
}

export const T1_STATUS: Record<string, StatusMeta> = {
  pending: { label: '待确认' },
  extended: { label: '延期待确认' },
  modify: { label: '待修改' },
  second: { label: '已修改待确认' },
  confirmed: { label: '已确认待上线' },
  online: { label: '已上线' },
  abolished: { label: '废止' },
};

export const T2_STATUS: Record<string, StatusMeta> = {
  wait: { label: '待运营确认' },
  supplement: { label: '待补充资料' },
  review: { label: '待区域审核' },
  modify: { label: '待运营修改' },
  rejected: { label: '已驳回' },
  confirmed: { label: '待上线' },
  online: { label: '已上线' },
};

export const ROLE_META: Record<RoleKey, { title: string; name: string; avatar: string; desc: string }> = {
  initiator: { title: '总部发起人', name: '6800-空调总部...', avatar: '总', desc: '发起全球派发需求' },
  owner: { title: '总部负责人', name: '6800-空调总部...', avatar: '总', desc: '发起全球派发 / 全量查看' },
  ops: { title: '总部运营人', name: '6800-官网运营中心', avatar: '运', desc: '接收并完成全球派发 / 区域提交' },
  regional: { title: '区域负责人', name: '区域负责人', avatar: '区', desc: '接收全球派发 / 发起区域提交' },
};

/** 总部运营人（刘扬）对接中南美 10 国 */
export const OPS_SCOPE = {
  region: '中南美',
  codes: COUNTRIES.filter((c) => c.r === '中南美').map((c) => c.c),
};

/* ───────────── 需求单（reactive） ───────────── */
export const ALL_T1: T1Row[] = reactive(seed.t1s);
export const ALL_T2: T2Row[] = reactive(seed.t2s);
/** 编号序号（新建需求时递增） */
export const seq = { t1: seed.t1Seq, t2: seed.t2Seq };

/** 编号：GD-国家简写-三位序号，多国用 | 连接 */
export const makeT1No = (codes: string[], n: number): string => `GD-${codes.join('|')}-${String(n).padStart(3, '0')}`;
/** 主单编号：GD-GLOBAL-序号，与首张子单同号 */
export const makeParentNo = (n: number): string => `GD-GLOBAL-${String(n).padStart(3, '0')}`;

/* ───────────── 最新动态消息 ───────────── */
export interface MessageItem {
  type: 'warn' | 'info';
  text: string;
  time: string;
}
export const MESSAGES: MessageItem[] = seed.MESSAGES;

/* ───────────── 取值工具 ───────────── */
/** 一个 T1 子单可覆盖多个国家（按区域负责人拆分后） */
export const t1Countries = (f: T1Row): Country[] =>
  f.recipient?.countries ??
  (f.codes && f.codes.length ? f.codes : [f.c]).map(countryByCode).filter(Boolean);
export const t1CodesText = (f: T1Row): string => t1Countries(f).map((c) => c.n).join('、');
export const t1Managers = (f: T1Row): string => Array.from(new Set(t1Countries(f).map((c) => c.m))).join('、');
/** 站点与语言副本：每行「域名 · 语言」 */
export const t1SiteLines = (f: T1Row): string[] =>
  t1Countries(f).flatMap((c) => c.s.map((x) => (x.l ? `${x.u.replace('https://', '')} · ${t(x.l)}` : x.u.replace('https://', ''))));
export const t2CountryName = (f: T2Row): string => countryByCode(f.c).n;

/* ───────────── 角色数据域 ───────────── */
export function visibleT1(role: RoleKey, manager: string): T1Row[] {
  if (role === 'regional') return ALL_T1.filter((f) => t1Countries(f).some((c) => c.m === manager));
  if (role === 'ops') {
    return ALL_T1.filter(
      (f) => t1Countries(f).some((c) => OPS_SCOPE.codes.includes(c.c)) && !['pending', 'extended'].includes(f.status),
    );
  }
  return ALL_T1.slice();
}
export function visibleT2(role: RoleKey, manager: string): T2Row[] {
  if (role === 'regional') return ALL_T2.filter((f) => f.manager === manager);
  if (role === 'ops') return ALL_T2.filter((f) => f.opsName === '刘扬');
  return ALL_T2.slice();
}

/* ───────────── 派发名单 ───────────── */
export interface PersonGroup {
  key: string;
  m: string;
  e: string;
  countries: Country[];
}
/** 按区域负责人归并国家，保持传入顺序：一个区域负责人 = 一个子单 */
export function personGroups(list: Country[]): PersonGroup[] {
  const map = new Map<string, PersonGroup>();
  list.forEach((c) => {
    const key = `${c.m}|${c.e}`;
    if (!map.has(key)) map.set(key, { key, m: c.m, e: c.e, countries: [] });
    (map.get(key) as PersonGroup).countries.push(c);
  });
  return Array.from(map.values());
}
export const managerRegion = (manager: string): string => COUNTRIES.find((c) => c.m === manager)?.r ?? '亚洲';
