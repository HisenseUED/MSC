/**
 * 自有渠道样机盘点：Mock 数据与业务派生逻辑（纯前端内存数据）
 */
import { reactive } from 'vue';
import { addDays, todayStr } from './mock';

export type InvStatus = '未开始' | '进行中' | '已完成';

export interface InvTask {
  id: string;
  name: string;
  group: string;
  start: string;
  end: string;
  /** 总量：任务涉及门店数 */
  total: number;
  /** 已完成：已完成盘点的门店数 */
  done: number;
  /** 待处理差异条数 */
  diff: number;
  remark: string;
  // 以下为列表筛选用的属性
  mcs: string[];
  offices: string[];
  stores: string[];
  series: string;
  models: string[];
  loan: '是' | '否';
}

/** 任务状态由任务时间推导 */
export function invStatusOf(t: { start: string; end: string }): InvStatus {
  const today = todayStr();
  if (today < t.start) return '未开始';
  if (today > t.end) return '已完成';
  return '进行中';
}

function task(i: number, o: Partial<InvTask> & { s: number; e: number; total: number; done: number; diff: number }): InvTask {
  const today = todayStr();
  return {
    id: 'PD' + today.slice(0, 4) + String(1001 + i),
    name: `${today.slice(0, 4)}年${Number(today.slice(5, 7))}月自有渠道样机盘点任务${i + 1}`,
    group: ['冰箱组', '冷柜组', '电视组', '洗衣机组'][i % 4],
    start: addDays(today, o.s),
    end: addDays(today, o.e),
    total: o.total,
    done: o.done,
    diff: o.diff,
    remark: '——',
    mcs: o.mcs ?? ['青岛营销中心', '济南营销中心'],
    offices: o.offices ?? ['青岛办事处', '济南办事处'],
    stores: o.stores ?? ['李沧万达店', '香港中路店', '泉城路店'],
    series: o.series ?? '海信冰箱',
    models: o.models ?? ['BCD-470WU', 'BCD-560WD'],
    loan: o.loan ?? '是',
  };
}

/** 任务列表（响应式） */
export const invTasks = reactive<InvTask[]>([
  task(0, { s: -30, e: -16, total: 475, done: 438, diff: 26, series: '海信冰箱' }),
  task(1, { s: -25, e: -10, total: 474, done: 438, diff: 26, series: '海信冰箱', mcs: ['青岛营销中心'], offices: ['青岛办事处'], stores: ['李沧万达店', '香港中路店', '崂山体验店'], models: ['BC/BD-318HT'], loan: '否' }),
  task(2, { s: -12, e: 3, total: 474, done: 438, diff: 26, series: '海信电视', mcs: ['济南营销中心'], offices: ['济南办事处'], stores: ['泉城路店', '历下家居店'], models: ['100D75S', '75D60S-PRO'] }),
  task(3, { s: -6, e: 9, total: 474, done: 438, diff: 26, series: '海信洗衣机', mcs: ['烟台营销中心'], offices: ['烟台办事处'], stores: ['芝罘万达店', '开发区体验店'], models: ['BCD-235WT'] }),
  task(4, { s: -2, e: 13, total: 474, done: 437, diff: 26, series: '东芝电视', models: ['100D80S'], loan: '否' }),
  task(5, { s: 3, e: 18, total: 475, done: 0, diff: 0, series: '容声冰箱', models: ['BCD-560WD'] }),
]);

let seq = 6;
export function addInvTask(o: {
  name: string;
  start: string;
  end: string;
  groups: string[];
  stores: { mc: string; store: string }[];
  models: string[];
  remark: string;
}): InvTask {
  const t: InvTask = {
    id: 'PD' + todayStr().slice(0, 4) + String(1001 + seq++),
    name: o.name,
    group: o.groups.join('、') || '—',
    start: o.start,
    end: o.end,
    total: o.stores.length,
    done: 0,
    diff: 0,
    remark: o.remark || '——',
    mcs: Array.from(new Set(o.stores.map((s) => s.mc))),
    offices: [],
    stores: o.stores.map((s) => s.store),
    series: '',
    models: o.models,
    loan: '是',
  };
  invTasks.unshift(t);
  return t;
}

// ====== 列表筛选项 ======
export const INV_FILTER_OPTIONS = {
  mc: ['青岛营销中心', '济南营销中心', '烟台营销中心'],
  office: ['青岛办事处', '济南办事处', '烟台办事处'],
  store: ['李沧万达店', '香港中路店', '崂山体验店', '泉城路店', '城阳家电中心', '历下家居店', '芝罘万达店', '开发区体验店', '即墨电器店', '槐荫家居店'],
  group: ['冰箱组', '冷柜组', '电视组', '洗衣机组'],
  series: ['海信电视', '东芝电视', '海信冰箱', '容声冰箱', '海信洗衣机', '海信厨卫'],
  model: ['BCD-470WU', 'BCD-235WT', 'BCD-560WD', 'BC/BD-318HT', '100D75S', '75D60S-PRO'],
  loan: ['是', '否'],
  status: ['未开始', '进行中', '已完成'] as InvStatus[],
};

// ====== 门店盘点明细 ======
export interface DetailRow {
  id: number;
  mc: string;
  bu: string;
  type: string;
  store: string;
  cis: string;
  merchant: string;
  manager: string;
  cat: string;
  group: string;
  model: string;
  status: '已盘点' | '未盘点';
  reason: string;
  time: string;
}

export const DIFF_REASONS = ['样机已售不补', '样机已售补充（≤30天）', '样机在展（需扫码拍照）'];
export const DIFF_TIPS: Record<string, string> = {
  样机已售不补: '门店样机已销售，不再补样',
  '样机已售补充（≤30天）': '样机已售，需明确补样时间，补样时间不超过 30 天',
  '样机在展（需扫码拍照）': '样机仍在展，需网格经理扫码拍照反馈',
};

type Base = Omit<DetailRow, 'id' | 'reason'>;
const B = (mc: string, bu: string, type: string, store: string, cis: string, merchant: string, manager: string, cat: string, group: string, model: string, status: '已盘点' | '未盘点', time: string): Base => ({ mc, bu, type, store, cis, merchant, manager, cat, group, model, status, time });
const DETAIL_BASE: Base[] = [
  B('青岛营销中心', '青岛BU', '京东专卖店', '李沧万达店', 'CIS76989564', '青岛信诚电器有限公司', '张伟', '冰箱', '冰箱组', 'BCD-470WU', '已盘点', '2026-10-14 09:20'),
  B('青岛营销中心', '青岛BU', '京东专卖店', '李沧万达店', 'CIS76989564', '青岛信诚电器有限公司', '张伟', '电视', '电视组', '100D75S', '未盘点', ''),
  B('青岛营销中心', '青岛BU', '京东专卖店', '香港中路店', 'CIS84120788', '青岛海联商贸有限公司', '李娜', '冰箱', '冰箱组', 'BCD-560WD', '已盘点', '2026-10-14 10:05'),
  B('青岛营销中心', '青岛BU', '京东超旗', '崂山体验店', 'CIS80983519', '青岛崂山万佳电器有限公司', '王强', '电视', '电视组', '75D60S-PRO', '已盘点', '2026-10-14 11:40'),
  B('济南营销中心', '济南BU', '京东专卖店', '泉城路店', 'CIS18135291', '济南泉城家电有限公司', '刘芳', '冷柜', '冷柜组', 'BC/BD-318HT', '未盘点', ''),
  B('青岛营销中心', '青岛BU', '京东专卖店', '城阳家电中心', 'CIS80123457', '青岛城阳家电有限公司', '陈晨', '冷柜', '冷柜组', 'BC/BD-318HT', '已盘点', '2026-10-14 15:12'),
  B('济南营销中心', '济南BU', '天猫优品', '历下家居店', 'CIS18244576', '济南历下家居商贸有限公司', '赵磊', '电视', '电视组', '100D80S', '未盘点', ''),
  B('烟台营销中心', '烟台BU', '天猫优品', '芝罘万达店', 'CIS80987612', '烟台芝罘家电商行', '孙丽', '电视', '电视组', '85D80S', '已盘点', '2026-10-15 09:30'),
  B('烟台营销中心', '烟台BU', '嘉岳零售云', '开发区体验店', 'CIS80976543', '烟台开发区电器城', '周涛', '冰箱', '冰箱组', 'BCD-235WT', '未盘点', ''),
  B('青岛营销中心', '青岛BU', '京东超旗', '即墨电器店', 'CIS80119023', '青岛即墨宏达电器有限公司', '吴敏', '冰箱', '冰箱组', 'BCD-560WD', '已盘点', '2026-10-15 10:20'),
  B('济南营销中心', '济南BU', '嘉岳零售云', '槐荫家居店', 'CIS18299810', '济南槐荫家居电器', '郑浩', '洗衣机', '洗衣机组', 'HW100-B139', '未盘点', ''),
  B('青岛营销中心', '青岛BU', '京东专卖店', '城阳家电中心', 'CIS80123457', '青岛城阳家电有限公司', '陈晨', '冰箱', '冰箱组', 'BCD-470WU', '已盘点', '2026-10-15 11:15'),
];
const ALT = [
  { cat: '冰箱', group: '冰箱组', model: 'BCD-560WD' },
  { cat: '电视', group: '电视组', model: '75D60S-PRO' },
  { cat: '冷柜', group: '冷柜组', model: 'BC/BD-318HT' },
  { cat: '洗衣机', group: '洗衣机组', model: 'HW100-B139' },
  { cat: '冰箱', group: '冰箱组', model: 'BCD-235WT' },
];

/** 每个任务一份明细（共 24 条演示记录，按任务编号轮换起点） */
export function buildDetail(code: string): DetailRow[] {
  const digits = code.replace(/[^0-9]/g, '');
  const seed = digits ? parseInt(digits.slice(-2), 10) % 6 : 0;
  const rows: Base[] = DETAIL_BASE.slice();
  DETAIL_BASE.forEach((r, i) => {
    let alt = ALT[i % ALT.length];
    if (alt.model === r.model) alt = ALT[(i + 1) % ALT.length];
    const done = i % 2 === 0;
    rows.push({
      ...r,
      cat: alt.cat,
      group: alt.group,
      model: alt.model,
      status: done ? '已盘点' : '未盘点',
      time: done ? `2026-10-15 ${String(9 + (i % 8)).padStart(2, '0')}:${String(10 + (i % 45)).padStart(2, '0')}` : '',
    });
  });
  const rotated = rows.slice(seed).concat(rows.slice(0, seed));
  let k = 0;
  return rotated.map((r, i) => {
    let reason = '';
    if (r.status === '未盘点') reason = DIFF_REASONS[k++ % DIFF_REASONS.length];
    return { ...r, id: i, reason };
  });
}

// ====== 新建任务：盘点范围 ======
export interface StoreRow {
  mc: string;
  group: string;
  lvl: string;
  type: string;
  /** 门店级别 */
  grade: string;
  store: string;
  cis: string;
}
const SR = (mc: string, group: string, lvl: string, type: string, grade: string, store: string, cis: string): StoreRow => ({ mc, group, lvl, type, grade, store, cis });
export const STORE_DATA: StoreRow[] = [
  SR('青岛营销中心', '冰箱组', '一级市场', '京东专卖店', 'S', '李沧万达店', 'CIS76989564'),
  SR('青岛营销中心', '冰箱组', '一级市场', '京东专卖店', 'A1', '香港中路店', 'CIS84120788'),
  SR('青岛营销中心', '冰箱组', '二级市场', '京东超旗', 'A2', '崂山体验店', 'CIS80983519'),
  SR('济南营销中心', '冷柜组', '二级市场', '京东专卖店', 'S', '泉城路店', 'CIS18135291'),
  SR('青岛营销中心', '冷柜组', '三级市场', '京东专卖店', 'B1', '城阳家电中心', 'CIS80123457'),
  SR('济南营销中心', '电视组', '一级市场', '天猫优品', 'A1', '历下家居店', 'CIS18244576'),
  SR('烟台营销中心', '电视组', '二级市场', '天猫优品', 'A2', '芝罘万达店', 'CIS80987612'),
  SR('烟台营销中心', '冰箱组', '三级市场', '嘉岳零售云', 'B1', '开发区体验店', 'CIS80976543'),
  SR('青岛营销中心', '洗衣机组', '二级市场', '京东超旗', 'A1', '即墨电器店', 'CIS80119023'),
  SR('济南营销中心', '洗衣机组', '三级市场', '嘉岳零售云', 'B1', '槐荫家居店', 'CIS18299810'),
];
export const SF_KEYS = [
  { key: 'mc', label: '营销中心' },
  { key: 'lvl', label: '市场级别' },
  { key: 'type', label: '渠道店型' },
  { key: 'store', label: '门店名称' },
] as const;
export type SfKey = (typeof SF_KEYS)[number]['key'];

// ====== 型号范围（品牌 → 系列 → 型号）======
export interface ModelLeaf {
  name: string;
  tag?: string;
}
export interface ModelSeries {
  name: string;
  leaves: ModelLeaf[];
}
export interface ModelBrand {
  name: string;
  children: ModelSeries[];
}
const L = (name: string, tag?: string): ModelLeaf => ({ name, tag });
export const MODEL_DATA: ModelBrand[] = [
  { name: '海信电视', children: [
    { name: '大板', leaves: [L('100D75S'), L('100D60S-PRO'), L('100D80S')] },
    { name: '旗舰机', leaves: [L('100E8S-PRO'), L('100E8S'), L('100E7S'), L('100U6S-PRO')] },
    { name: '阵列', leaves: [L('75D60S-PRO'), L('75D75S'), L('85D80S'), L('85D60S-J')] },
  ] },
  { name: '东芝电视', children: [
    { name: '大板', leaves: [L('100Z600QFR-S')] },
    { name: '旗舰机', leaves: [L('85R700SF'), L('75R700SF')] },
    { name: '结构机', leaves: [L('85Z570QF-R'), L('75Z570QF-R'), L('85Z520SF'), L('75Z520SF')] },
  ] },
  { name: '海信空调', children: [
    { name: '挂机', leaves: ['A230', 'A170', 'A51', 'A6', 'C320', 'E5', 'E390', 'S621', 'S590', 'S620', 'U6', 'X5M', 'X510', 'X5J', 'X5201'].map((n) => L(n)) },
    { name: '柜机', leaves: ['A211', 'C320', 'S621', 'S590', 'S620', 'U6', 'X5C', 'X662'].map((n) => L(n)) },
  ] },
  { name: '容声冰箱', children: [
    { name: '专供', leaves: [L('BCD-511Q30CZGBZ', '京专'), L('BCD-516Q30FZGBZ', '京专'), L('BCD-501Q40CZGBZ', '京专'), L('BCD-501Q40FZGBX', '京专'), L('BCD-635D30SNGBX', '京专'), L('BCD-562Q40CZGBY', '优品'), L('BCD-558Q40FZGBY', '优品'), L('BCD-501Q30CZGBY', '优品'), L('BCD-501Q30FZGBY', '优品')] },
    { name: '阵列', leaves: [L('BCD-600P50FZGBX雪霁影', '法式'), L('BCD-509P60FZBBX月华锦', '法式'), L('BCD-507Q50FZBBX云脂瑜', '法式'), L('BCD-506P60CZBBK浮光玺'), L('BCD-507Q50CZBBX云脂瑜'), L('BCD-600P50CZGBX雪霁影（京专）', '大冰象'), L('BCD-603P60CZGBK（优品）', '大冰象')] },
  ] },
  { name: '海信冰箱', children: [
    { name: '专供', leaves: [L('BCD-562V5CQGQX', '京专'), L('BCD-562V5FQGQX', '京专'), L('BCD-508E5SCZSD-颜色1', '优品'), L('BCD-508E5SCZSD-颜色2', '优品'), L('BCD-509E5SFZSD', '优品'), L('BCD-509E7SFZSD-EC34', '优品'), L('TR-600E7SCZKD', '优品'), L('TR-600E7SFZKD', '优品')] },
    { name: '阵列', leaves: ['TR-543U6FZGQA', 'BCD-506S3SCZGA', 'BCD-506S3SFZGA', 'BCD-510S3SCZGX', 'TR-570S3SCQGX', 'TR-602U6SCZKX', 'TR-606U6SCZGA', 'TR-606U6SFZIA'].map((n) => L(n)) },
  ] },
  { name: '海信洗衣机', children: [
    { name: '全家筒大筒', leaves: ['WH120N6S-6', 'WH120E5S', 'WH120E5S-1', 'WH130E8Q', 'WH130E8Q-1'].map((n) => L(n)) },
    { name: '小筒', leaves: ['WV20G-H', 'WV20W', 'WV20W-1', 'WV50G', 'WV50G-2'].map((n) => L(n)) },
    { name: '普通', leaves: ['WD120N3S-6', 'WF120N3S-6', 'WD100N3Q-6', 'WF100N3Q-6', 'WD120E3S', 'WF120E3S', 'WD100E3Q-6', 'WF100E3Q-6'].map((n) => L(n)) },
    { name: '大店专供', leaves: [L('WH130U9Q'), L('WH130U9Q-1')] },
  ] },
  { name: '海信厨卫', children: [
    { name: '全家筒大筒', leaves: [L('CXW-300-C3-Pro', '烟灶'), L('CXW-230-KC05', '烟灶'), L('CXW-300-SC05', '烟灶'), L('CXW-188-SC03', '烟灶'), L('CXW-300-TC05', '烟灶'), L('S3G', '电热'), L('SC10', '电热'), L('XT3A', '燃热'), L('PT3A', '燃热')] },
  ] },
];
/** 物料组 → 可选品牌（空数组表示暂无对应型号） */
export const GROUP_SCOPE: Record<string, string[]> = {
  冰箱组: ['海信冰箱', '容声冰箱'],
  冷柜组: [],
  电视组: ['海信电视', '东芝电视'],
  洗衣机组: ['海信洗衣机'],
};
