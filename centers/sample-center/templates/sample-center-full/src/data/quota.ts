/**
 * 样机额度申请：Mock 数据与审批流转逻辑（纯前端内存数据）
 */
import { reactive } from 'vue';
import { todayStr } from './mock';

export type QuotaStatus = 'draft' | 'review' | 'pass' | 'reject' | 'withdraw';
export const STATUS_TEXT: Record<QuotaStatus, string> = { draft: '草稿', review: '审批中', pass: '已通过', reject: '已驳回', withdraw: '已撤回' };
export const STATUS_COLOR: Record<QuotaStatus, string> = { draft: 'gray', review: 'arcoblue', pass: 'green', reject: 'red', withdraw: 'orange' };

/** 审批节点（顺序即流转顺序） */
export const FLOW_NODES = [
  { key: 'deptHead', name: '部门负责人', comment: '已查看申请信息，同意。' },
  { key: 'dirSupervisor', name: '归口部门主管', comment: '已复核，同意。' },
  { key: 'dirHead', name: '归口部门负责人', comment: '已复核申请，同意。' },
  { key: 'firstHead', name: '一级部门长', comment: '同意。' },
  { key: 'assetSupervisor', name: '财务资产主管', comment: '已核验额度信息，同意。' },
  { key: 'financeVp', name: '财务副总经理', comment: '已审核，同意。' },
  { key: 'gm', name: '总经理', comment: '已查看全部审批信息，同意。' },
] as const;
/** 拥有整页编辑权限的节点：财务资产主管 */
export const FULL_EDIT_NODE = 4;

export interface DetailRow {
  uid: number;
  model: string;
  storeCode: string;
  storeName: string;
  area: number | undefined;
  exist: number | undefined;
  qty: number;
  unit: number;
  /** 核定合计金额（审批节点可改，默认等于 qty × unit） */
  approved: number | undefined;
  note: string;
}

export interface FlowRecord {
  time: string;
  operator: string;
  action: string;
  opinion: string;
  /** 该节点修改字段 / 金额的说明 */
  changes?: string[];
}

export interface QuotaApply {
  no: string;
  theme: string;
  applyType: 'yes' | 'no';
  applicant: string;
  applyDate: string;
  accountCompany: string;
  period: string;
  org: string;
  material: string;
  quotaType: '临时额度' | '固定额度' | '';
  start: string;
  end: string;
  merchant: string;
  credit: string;
  applyAmt: number | undefined;
  scene: string;
  sceneDesc: string;
  detailNote: string;
  details: DetailRow[];
  files: string[];
  status: QuotaStatus;
  /** 当前审批节点序号（0~6），仅审批中有意义 */
  nodeIndex: number;
  /** 各节点的处理记录，下标与 FLOW_NODES 对应 */
  records: (FlowRecord | null)[];
}

let uidSeq = 1;
export const newUid = () => uidSeq++;

export function emptyDetail(): DetailRow {
  return { uid: newUid(), model: '', storeCode: '', storeName: '', area: undefined, exist: undefined, qty: 1, unit: 0, approved: undefined, note: '' };
}

/** SAP / 系统带出的固定演示值 */
export const SAP = { machine: 12500, normal: 8600, push: 12500, maintain: 120, used: 33.5, overdueAmt: 0, overdueCnt: 0 };
export const APPLICANT = { name: '杜鹏', phone: '151****9776', org: '冰箱漯河分公司', dept: '容声冰箱产品部 | 职位' };

export const OPTIONS = {
  accountCompany: ['广东海信冰箱营销股份有限公司', '青岛海信空调营销股份有限公司', '广东海信洗衣机营销股份有限公司'],
  period: ['2026年10期', '2026年09期', '2026年08期'],
  org: ['冰箱漯河分公司', '冰箱郑州分公司', '冰箱武汉分公司'],
  material: ['容声冷柜', '容声冰箱', '海信冰箱'],
  quotaType: ['临时额度', '固定额度'],
  credit: ['冰箱漯河-容声冷柜-样机', '冰箱漯河-容声冰箱-样机', '冰箱郑州-冷柜-样机'],
  scene: ['现有商家门店新增出样', '现有商家新进门店出样', '新客户新增出样'],
  applyType: [
    { value: 'yes', label: '是（审批完自动发起对应门店上样流程）' },
    { value: 'no', label: '否（仅增加样机额度池额度）' },
  ],
};

export function newApply(): QuotaApply {
  return {
    no: '',
    theme: '',
    applyType: 'yes',
    applicant: APPLICANT.name,
    applyDate: todayStr(),
    accountCompany: '',
    period: '',
    org: '',
    material: '',
    quotaType: '',
    start: '',
    end: '',
    merchant: '',
    credit: '',
    applyAmt: undefined,
    scene: '',
    sceneDesc: '',
    detailNote: '',
    details: [emptyDetail()],
    files: ['门店上样申请说明.pdf', '样机占用情况统计表.xlsx'],
    status: 'draft',
    nodeIndex: 0,
    records: Array(FLOW_NODES.length).fill(null),
  };
}

export function lineTotal(d: DetailRow) {
  return (d.qty || 0) * (d.unit || 0);
}
export const fmtMoney = (n: number | undefined) => Number(n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ====== 示例数据（来自原型列表）======
const COMPLETED_TIMES = ['2026-09-29 10:12:40', '2026-09-29 10:35:19', '2026-09-29 10:58:03', '2026-09-29 11:20:47', '2026-09-29 11:48:26', '2026-09-29 13:15:52', '2026-09-29 14:02:10'];
function completedRecords(upTo: number): (FlowRecord | null)[] {
  return FLOW_NODES.map((n, i) => (i < upTo ? { time: COMPLETED_TIMES[i], operator: `${n.name}`, action: '通过', opinion: n.comment } : null));
}

interface Seed {
  no: string;
  theme: string;
  apply: 'yes' | 'no';
  quota: '临时额度' | '固定额度';
  amt: number;
  merchant: string;
  org: string;
  applicant: string;
  date: string;
  status: QuotaStatus;
  node?: number;
}
const SEEDS: Seed[] = [
  { no: 'OPC67444010003D2607008395', theme: '容声冷柜新店上样额度申请', apply: 'yes', quota: '临时额度', amt: 2299, merchant: '700703592，五星电器郑州店', org: '冰箱漯河分公司', applicant: '杜鹏', date: '2026-07-24', status: 'review', node: 0 },
  { no: 'OPC67444010003D2607008396', theme: '老品置换补货临时额度', apply: 'no', quota: '固定额度', amt: 1580, merchant: '708130296，鑫悦洛阳店', org: '容声冰箱产品部', applicant: '李娜', date: '2026-07-22', status: 'pass' },
  { no: 'OPC67444010003D2607008397', theme: '换季样机池额度补充', apply: 'yes', quota: '固定额度', amt: 3600, merchant: '708130297，京东五星郑州店', org: '冰箱漯河分公司', applicant: '王勇', date: '2026-07-20', status: 'reject' },
  { no: 'OPC67444010003D2607008398', theme: '活动促销临时出样额度', apply: 'no', quota: '临时额度', amt: 980, merchant: '708130298，区域连锁南阳店', org: '容声冰箱产品部', applicant: '赵德', date: '2026-07-18', status: 'draft' },
  { no: 'OPC67444010003D2607008399', theme: '新店开业批量上样额度', apply: 'yes', quota: '固定额度', amt: 5200, merchant: '708130299，嘉岳平顶山店', org: '冰箱漯河分公司', applicant: '罗保栋', date: '2026-07-16', status: 'review', node: 2 },
  { no: 'OPC67444010003D2607008400', theme: '低效样机清理额度释放申请', apply: 'no', quota: '固定额度', amt: 0, merchant: '708130300，丹尼斯新乡店', org: '容声冰箱产品部', applicant: '刘继', date: '2026-07-14', status: 'withdraw' },
  { no: 'OPC67444010003D2607008401', theme: '暑期旺季补货上样额度', apply: 'yes', quota: '临时额度', amt: 2750, merchant: '708130301，大商集团洛阳店', org: '冰箱漯河分公司', applicant: '张敏', date: '2026-07-12', status: 'pass' },
  { no: 'OPC67444010003D2607008402', theme: '老品样机转销售额度核销', apply: 'no', quota: '临时额度', amt: 0, merchant: '708130302，永乐家电开封店', org: '容声冰箱产品部', applicant: '孙军', date: '2026-07-10', status: 'draft' },
  { no: 'OPC67444010003D2607008403', theme: '门店升级换新上样额度', apply: 'yes', quota: '固定额度', amt: 4100, merchant: '708130303，八方电器焦作店', org: '冰箱漯河分公司', applicant: '王鑫', date: '2026-07-08', status: 'review', node: 4 },
  { no: 'OPC67444010003D2607008404', theme: '中秋促销临时出样额度', apply: 'no', quota: '临时额度', amt: 1320, merchant: '708130304，宏信通许昌店', org: '容声冰箱产品部', applicant: '丁亮', date: '2026-07-05', status: 'pass' },
];

function fromSeed(s: Seed): QuotaApply {
  const code = s.merchant.split(/[，,]/)[0] || '';
  const node = s.node ?? 0;
  return {
    no: s.no,
    theme: s.theme,
    applyType: s.apply,
    applicant: s.applicant,
    applyDate: s.date,
    accountCompany: '广东海信冰箱营销股份有限公司',
    period: '2026年10期',
    org: s.org.includes('分公司') ? s.org : '冰箱漯河分公司',
    material: '容声冷柜',
    quotaType: s.quota,
    start: s.date,
    end: '2026-12-31',
    merchant: s.merchant,
    credit: '冰箱漯河-容声冷柜-样机',
    applyAmt: s.amt,
    scene: '现有商家门店新增出样',
    sceneDesc: '新开门店首批上样，覆盖主推中高端机型，提升终端形象与动销。',
    detailNote: '该门店为新开旗舰店，展台面积充足，样机效率高于区域均值，建议按申请额度配置样机。',
    details: [{ uid: newUid(), model: 'BD/BC-202Z30HNGA', storeCode: code, storeName: s.merchant, area: 12, exist: 5, qty: 1, unit: s.amt, approved: s.amt, note: '' }],
    files: ['门店上样申请说明.pdf', '样机占用情况统计表.xlsx'],
    status: s.status,
    nodeIndex: node,
    records: s.status === 'review' ? completedRecords(node) : s.status === 'pass' ? completedRecords(FLOW_NODES.length) : Array(FLOW_NODES.length).fill(null),
  };
}

/** 申请列表（响应式） */
export const quotaList = reactive<QuotaApply[]>(SEEDS.map(fromSeed));

export const MERCHANT_OPTIONS = Array.from(new Set(['2007036，鑫悦电器', '2007037，嘉岳易购', ...SEEDS.map((s) => s.merchant)]));

export const deepClone = <T>(o: T): T => JSON.parse(JSON.stringify(o));

function genNo() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `OPC${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}00000`;
}
export const nowStr = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

/** 保存（暂存 / 提交）：新建则插入列表头部，编辑则替换原单据 */
export function saveApply(form: QuotaApply, status: 'draft' | 'review'): QuotaApply {
  const rec = deepClone(form);
  rec.status = status;
  rec.no = rec.no || genNo();
  if (status === 'review') {
    rec.nodeIndex = 0;
    rec.records = Array(FLOW_NODES.length).fill(null);
    rec.details.forEach((d) => (d.approved = lineTotal(d)));
  }
  const i = quotaList.findIndex((x) => x.no && x.no === rec.no);
  if (i >= 0) quotaList.splice(i, 1, rec);
  else quotaList.unshift(rec);
  return rec;
}
export function withdrawApply(no: string) {
  const r = quotaList.find((x) => x.no === no);
  if (r) r.status = 'withdraw';
}

/** 演示用：把单据直接切换到某个审批节点（此前节点自动补齐为已通过） */
export function jumpToNode(no: string, index: number) {
  const r = quotaList.find((x) => x.no === no);
  if (!r) return;
  r.nodeIndex = index;
  r.records = completedRecords(index);
}

/** 审批提交：返回是否整单结束 */
export function submitApproval(
  no: string,
  action: 'pass' | 'reject',
  opinion: string,
  changes: string[],
  patch?: QuotaApply,
): 'next' | 'passed' | 'rejected' {
  const r = quotaList.find((x) => x.no === no);
  if (!r) return 'next';
  const node = FLOW_NODES[r.nodeIndex];
  if (patch && r.nodeIndex === FULL_EDIT_NODE) {
    // 财务资产主管可改的字段回写（其余节点只允许改核定金额）
    Object.assign(r, { ...patch, no: r.no, status: r.status, nodeIndex: r.nodeIndex, records: r.records, applyDate: r.applyDate, org: r.org });
  } else if (patch) {
    r.details.forEach((d, i) => (d.approved = patch.details[i]?.approved));
  }
  r.records[r.nodeIndex] = {
    time: nowStr(),
    operator: `当前用户（${node.name}）`,
    action: action === 'pass' ? '通过' : '驳回',
    opinion,
    changes,
  };
  if (action === 'reject') {
    r.status = 'reject';
    return 'rejected';
  }
  if (r.nodeIndex >= FLOW_NODES.length - 1) {
    r.status = 'pass';
    return 'passed';
  }
  r.nodeIndex++;
  return 'next';
}

/** 驳回到某个历史节点：当前节点记录「驳回」，流程回到目标节点，目标及之后的记录清空 */
export function rejectToNode(no: string, target: number) {
  const r = quotaList.find((x) => x.no === no);
  if (!r) return;
  r.nodeIndex = target;
  r.records = r.records.map((rec, i) => (i < target ? rec : null));
}
