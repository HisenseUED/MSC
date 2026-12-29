/** 任务流程状态（暂存 / 已提交 / 已审批），展示状态由有效期推导 */
export type FlowStatus = '暂存' | '已提交' | '已审批';
/** 认购任务展示状态 */
export type TaskStatus = FlowStatus | '已开始' | '已结束';

/** 新品信息（一组） */
export interface ProductInfo {
  /** 品类大类 */
  cat?: string;
  /** 物料组 */
  matGrp?: string;
  /** 机型 */
  mtype?: string;
  model: string;
  series: string;
  theme: string;
  intro: string;
  price: number;
  retail: number;
  freq: string;
  /** 有效期（编辑页多组产品各自维护） */
  start?: string;
  end?: string;
  /** 宣传图（dataURL，空则用默认图） */
  img?: string;
}

/** 原型提取的原始门店记录 */
export interface RawStore {
  store: string;
  code: string;
  mName: string;
  mkt: string;
  branch: string;
  ofc: string;
  level: string;
  gm: string;
  cat: string;
  matGrp: string;
  mtype: string;
  model: string;
  subTime: string;
  plantTime: string;
}

export interface RawTask {
  id: string;
  flow: FlowStatus;
  start: string;
  end: string;
  prod: ProductInfo;
  stores: RawStore[];
}

/** 任务下的门店认购明细 */
export interface TaskStore extends RawStore {
  bd: string;
  bu: string;
  plm: string;
  subQty: number;
  subStatus: '已认购' | '未认购';
  plantStatus: '已上样' | '未上样';
  deadline: string;
  sn: string;
  cis: string;
}

export interface Task {
  id: string;
  flow: FlowStatus;
  status: TaskStatus;
  start: string;
  end: string;
  /** 首组新品信息（列表展示用） */
  prod: ProductInfo;
  /** 全部新品信息（编辑页多组） */
  products: ProductInfo[];
  stores: TaskStore[];
  /** 发布范围（树路径），仅编辑页创建的任务有 */
  range?: string[];
}

/** 原型提取的上样进度统计原始记录 */
export interface RawSsRow {
  mkt: string;
  ofc: string;
  cis: string;
  store: string;
  shopCode: string;
  shopName: string;
  tsCode: string;
  tsName: string;
  model: string;
  matGrp: string;
  short: string;
  taskId: string;
  sn: string;
  taskType: string;
  src: string;
  bd: string;
  bu: string;
  grid: string;
  mgr: string;
  valid: string;
  subStatus: '已认购' | '未认购';
  subTime: string;
  plantDeadline: string;
  plantStatus: '已上样' | '未上样';
  plantTime: string;
}

export interface TreeNode {
  name: string;
  children?: TreeNode[];
}
