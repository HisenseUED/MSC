/**
 * 售后订单内存 store + 业务规则（按原型 V1.5.20 简化迁移）
 */
import { reactive } from 'vue';

export type TagColor = 'green' | 'orange' | 'red' | 'arcoblue' | 'gray' | 'purple' | 'cyan';

export const AFTER_STATES = ['待审核', '待决策', '执行中', '撤回售后失败', '已拒绝', '已关闭', '已完成', '已撤回'];
export const CLOSED_STATES = ['已关闭', '已完成', '已撤回'];

export const stateColor: Record<string, TagColor> = {
  待审核: 'orange',
  待决策: 'arcoblue',
  执行中: 'cyan',
  撤回售后失败: 'red',
  已拒绝: 'gray',
  已关闭: 'gray',
  已完成: 'green',
  已撤回: 'gray',
  '—': 'gray',
};
export const cleanColor: Record<string, TagColor> = { 清洗中: 'arcoblue', 清洗成功: 'green', 清洗失败: 'red' };
export const shipColor: Record<string, TagColor> = {
  未发货: 'gray',
  部分发货: 'orange',
  全部发货: 'green',
  状态未知: 'gray',
  包含发货异常: 'red',
};
export const callbackColor: Record<string, TagColor> = { 待回传: 'orange', 回传成功: 'green', 回传失败: 'red', 无需回传: 'gray' };
export const dnColor: Record<string, TagColor> = {
  已出库: 'green',
  待出库: 'orange',
  已拒收: 'purple',
  运输中: 'arcoblue',
  已签收: 'green',
  物流异常: 'red',
  '—': 'gray',
};

// ===== 决策路线 =====
export type RouteKey = 'ROUTE_RETURN_REFUND' | 'ROUTE_ALREADY_REJECTED' | 'ROUTE_CANCEL' | 'ROUTE_AGREE_REFUND' | 'ROUTE_CHANGE_REFUND';
export const ROUTE_LIBRARY: Record<RouteKey, { code: RouteKey; name: string; desc: string; steps: string[] }> = {
  ROUTE_RETURN_REFUND: {
    code: 'ROUTE_RETURN_REFUND',
    name: '售后退货退款',
    desc: 'Make Decision 确认后启动退货退款流程；全部必需内部处理完成后售后完成，Lazada 原始 RETURN 按本期约定调用 agreeRefund。',
    steps: ['发起售后', '售后中', '售后完成'],
  },
  ROUTE_ALREADY_REJECTED: {
    code: 'ROUTE_ALREADY_REJECTED',
    name: '已拒收',
    desc: '退货退款与仅退款均可选；拒收单存在、商品集合一致、逐商品数量一致三项同时通过后关闭售后单；拒收单行稳定标识做幂等防重，不额外校验可退量/占用。',
    steps: ['已拒收', '关闭售后单'],
  },
  ROUTE_CANCEL: {
    code: 'ROUTE_CANCEL',
    name: '取消订单',
    desc: 'Shopee 仅支持整单取消，Lazada 支持整单或一条/多条完整商品行取消，不允许行内部分数量；订单/渠道动作未成功时保持执行中并停留在当前节点；取消成功后才完成路线，且不计售后结果回传。',
    steps: ['校验取消范围及目标行状态', '取消正向订单', '执行渠道取消动作', '结束'],
  },
  ROUTE_AGREE_REFUND: {
    code: 'ROUTE_AGREE_REFUND',
    name: '同意退款',
    desc: '平台原生仅退款审核通过后，按原商品行跨售后累计金额校验；内部节点全部完成后回传 Lazada 原售后同意结果。',
    steps: ['校验退款金额', '开票', '结算中心退款'],
  },
  ROUTE_CHANGE_REFUND: {
    code: 'ROUTE_CHANGE_REFUND',
    name: '改为仅退款',
    desc: '客服已调整 MSC 售后类型；逐行填写退款金额并按原商品行跨售后累计校验，执行完毕不回传原售后结果。',
    steps: ['记录金额与凭证', '生成资金凭证 SAP', '开票', '结算中心退款'],
  },
};
export const DEFAULT_STEPS = ['客服审核申请', 'Make Decision 决策', '执行售后动作', '完成售后'];

// ===== 类型 =====
export interface Item {
  line: string;
  name: string;
  sku: string;
  buy: number;
  qty: number;
  price: number;
  before: number;
  paid: number;
  refund: number;
  refunded: number;
}
export interface Pkg {
  dn: string;
  status: '已出库' | '待出库' | '已拒收';
  logistics: string;
  carrier: string;
  tracking: string;
  shippedAt: string;
  qty: number;
  error?: string;
}
export interface FwdLine {
  id: string;
  name: string;
  sku: string;
  qty: number;
  amount: number;
  packages: Pkg[];
}
export interface Forward {
  salesNo: string;
  salesCreatedAt: string;
  updated: string;
  orderStatus: '可取消' | '不可取消';
  partialRefund: boolean;
  lines: FwdLine[];
}
export interface CallbackRecord {
  action: string;
  status: '待回传' | '回传成功' | '回传失败';
}
export interface LogRow {
  time: string;
  user: string;
  type: string;
  content: string;
  result: string;
}
export interface AfterSale {
  id: string;
  channel: 'Shopee' | 'Lazada';
  shop: string;
  orderNo: string;
  returnSn: string;
  applyTime: string;
  type: '退货退款' | '仅退款';
  items: Item[];
  amount: number;
  reason: string;
  forward: Forward | null;
  clean: '清洗中' | '清洗成功' | '清洗失败';
  exceptionType: string;
  failReason: string;
  recovered: boolean;
  manualCleanCount: number;
  state: string;
  route: RouteKey | '';
  cur: number;
  nodeFailed: boolean;
  changedToRefund: boolean;
  callbacks: CallbackRecord[];
  deadline: string;
  remain: string;
  closedBy: string;
  closedReason: string;
  rejectRemark: string;
  decisionRefund: number;
  cancelPayload: { scope: string; lineIds: string[] } | null;
  logs: LogRow[];
}

const pad = (n: number) => String(n).padStart(2, '0');
export function nowStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
export function logAfterSale(o: AfterSale, user: string, type: string, content: string, result = '成功') {
  o.logs.unshift({ time: nowStr(), user, type, content, result });
}

// ===== 种子数据 =====
const goods = {
  A: { name: 'Hisense 55" 4K UHD Smart TV', sku: 'HS-TV55-A', price: 799, buy: 1, qty: 1 },
  B: { name: 'Hisense 7kg Front Load Washer', sku: 'HS-WM7-B', price: 649, buy: 1, qty: 1 },
  C: { name: 'Hisense 342L Inverter Fridge', sku: 'HS-FR342-C', price: 899, buy: 1, qty: 1 },
  D: { name: 'Hisense Wall Bracket', sku: 'HS-BRK-01', price: 29.9, buy: 2, qty: 2 },
} as const;
type GKey = keyof typeof goods;

function mkItems(keys: GKey[]): Item[] {
  return keys.map((k, i) => {
    const g = goods[k];
    const before = +(g.price * g.buy).toFixed(2);
    const paid = +(before * 0.95).toFixed(2);
    const refund = +((paid / g.buy) * g.qty).toFixed(2);
    return { line: `L00${i + 1}`, name: g.name, sku: g.sku, buy: g.buy, qty: g.qty, price: g.price, before, paid, refund, refunded: 0 };
  });
}

type FwdKind = 'none' | 'unshipped' | 'partial' | 'full' | 'rejected' | 'error';
function mkForward(seq: string, items: Item[], kind: FwdKind): Forward | null {
  if (kind === 'none') return null;
  const lines: FwdLine[] = items.map((it, i) => {
    const id = `SO-${seq}-${(i + 1) * 10}`;
    const dn = `DN-${seq}-${pad(i + 1)}`;
    const base = { dn, logistics: '—', carrier: '—', tracking: '—', shippedAt: '—' };
    let packages: Pkg[] = [];
    if (kind === 'full') packages = [{ ...base, status: '已出库', logistics: '运输中', carrier: 'Ninja Van', tracking: `NV88${seq}${i}`, shippedAt: '2026-09-09 14:20:00', qty: it.buy }];
    if (kind === 'partial') {
      packages =
        i === 0
          ? [{ ...base, status: '已出库', logistics: '已签收', carrier: 'Ninja Van', tracking: `NV77${seq}${i}`, shippedAt: '2026-09-09 10:05:00', qty: it.buy }]
          : [{ ...base, status: '待出库', qty: it.buy }];
    }
    if (kind === 'rejected') packages = [{ ...base, status: '已拒收', logistics: '已签收', carrier: 'J&T Express', tracking: `JT66${seq}${i}`, shippedAt: '2026-09-08 16:40:00', qty: it.qty }];
    if (kind === 'error') packages = [{ ...base, status: '已出库', logistics: '物流异常', carrier: 'Ninja Van', tracking: `NV99${seq}${i}`, shippedAt: '2026-09-09 09:30:00', qty: it.buy, error: '承运商回传：包裹地址异常' }];
    return { id, name: it.name, sku: it.sku, qty: it.buy, amount: it.paid, packages };
  });
  return {
    salesNo: `SO-${seq}`,
    salesCreatedAt: '2026-09-08 09:15:00',
    updated: '2026-09-11 08:00:00',
    orderStatus: kind === 'full' || kind === 'rejected' ? '不可取消' : '可取消',
    partialRefund: false,
    lines,
  };
}

interface Seed {
  ch: 'Shopee' | 'Lazada';
  type: '退货退款' | '仅退款';
  state: string;
  clean?: AfterSale['clean'];
  g: GKey[];
  fwd: FwdKind;
  route?: RouteKey;
  cur?: number;
  reason: string;
  extra?: Partial<AfterSale>;
}

const seeds: Seed[] = [
  { ch: 'Shopee', type: '退货退款', state: '待审核', g: ['A'], fwd: 'full', reason: '商品与描述不符' },
  { ch: 'Lazada', type: '退货退款', state: '待决策', g: ['B'], fwd: 'unshipped', reason: '买家不想要了' },
  { ch: 'Shopee', type: '仅退款', state: '待决策', g: ['C'], fwd: 'unshipped', reason: '未收到商品' },
  { ch: 'Lazada', type: '退货退款', state: '待决策', g: ['A', 'D'], fwd: 'rejected', reason: '买家拒收包裹' },
  { ch: 'Shopee', type: '退货退款', state: '执行中', g: ['B'], fwd: 'full', route: 'ROUTE_RETURN_REFUND', cur: 1, reason: '收到商品破损' },
  { ch: 'Shopee', type: '退货退款', state: '撤回售后失败', g: ['D'], fwd: 'partial', route: 'ROUTE_RETURN_REFUND', cur: 1, reason: '错发漏发' },
  { ch: 'Lazada', type: '仅退款', state: '已拒绝', g: ['A'], fwd: 'unshipped', reason: '买家不想要了', extra: { rejectRemark: '订单已发出，不支持仅退款' } },
  { ch: 'Lazada', type: '退货退款', state: '已完成', g: ['B'], fwd: 'full', route: 'ROUTE_RETURN_REFUND', cur: 3, reason: '商品质量问题' },
  { ch: 'Lazada', type: '退货退款', state: '已撤回', g: ['C'], fwd: 'unshipped', reason: '物流延迟' },
  { ch: 'Shopee', type: '退货退款', state: '已关闭', g: ['A'], fwd: 'error', reason: '商品与描述不符', extra: { closedBy: '客服岗', closedReason: '买家线下协商完成' } },
  { ch: 'Shopee', type: '退货退款', state: '—', clean: '清洗失败', g: ['A'], fwd: 'none', reason: '收到商品破损' },
  { ch: 'Lazada', type: '仅退款', state: '—', clean: '清洗中', g: ['D'], fwd: 'none', reason: '少件' },
];

function buildOrder(s: Seed, i: number): AfterSale {
  const seq = `2026091${pad(i)}`;
  const items = mkItems(s.g);
  const amount = +items.reduce((n, it) => n + it.refund, 0).toFixed(2);
  const clean = s.clean ?? '清洗成功';
  const id = `AS-SG-20260911-${String(18 - i).padStart(5, '0')}`;
  const failed = clean === '清洗失败';
  const o: AfterSale = {
    id,
    channel: s.ch,
    shop: s.ch === 'Shopee' ? 'Hisense Official Store' : 'Hisense Mall',
    orderNo: `2509${pad(8 + (i % 3))}${s.ch === 'Shopee' ? 'SN' : 'LZ'}${817209 + i * 137}`,
    returnSn: s.ch === 'Shopee' ? `250911SH${String(723 - i).padStart(6, '0')}` : `RV${99120 + i}`,
    applyTime: `2026-09-11 ${pad(9 + (i % 9))}:${pad(10 + i * 3)}:00`,
    type: s.type,
    items,
    amount,
    reason: s.reason,
    forward: mkForward(seq, items, s.fwd),
    clean,
    exceptionType: failed ? '必填字段校验失败' : '',
    failReason: failed ? '必填字段缺失：reason 售后原因为空' : '',
    recovered: false,
    manualCleanCount: 0,
    state: s.state,
    route: s.route ?? '',
    cur: s.cur ?? 0,
    nodeFailed: false,
    changedToRefund: false,
    callbacks: [],
    deadline: `2026-09-${pad(14 + (i % 5))} 18:00`,
    remain: ['已完成', '已关闭', '已拒绝', '已撤回', '—'].includes(s.state) ? '—' : `${(i % 4) + 1}天${(i * 3) % 24}小时`,
    closedBy: '',
    closedReason: '',
    rejectRemark: '',
    decisionRefund: 0,
    cancelPayload: null,
    logs: [
      { time: '2026-09-11 09:12:03', user: '系统', type: '接入', content: `拉取${s.ch}售后申请 ${i ? '' : ''}已保存原始报文`, result: '成功' },
      { time: '2026-09-11 09:12:08', user: '系统', type: '清洗', content: failed ? '字段校验失败，进入清洗失败' : '售后字段清洗并关联正向订单', result: failed ? '失败' : '成功' },
    ],
    ...s.extra,
  };
  if (s.state === '已完成' && s.ch === 'Lazada') o.callbacks = [{ action: 'agreeRefund', status: '回传成功' }];
  if (s.state === '执行中' && s.ch === 'Lazada') o.callbacks = [{ action: 'agreeRefund', status: '待回传' }];
  return o;
}

export const orders: AfterSale[] = reactive(seeds.map(buildOrder));

// ===== 派生 =====
export function shippingSummary(o: AfterSale) {
  const f = o.forward;
  if (!f) return { status: '状态未知', need: 0, sent: 0, dns: 0, sentDns: 0, text: '正向订单未关联' };
  const pk = f.lines.flatMap((l) => l.packages);
  const need = f.lines.reduce((n, l) => n + l.qty, 0);
  const sent = pk.filter((p) => p.status === '已出库').reduce((n, p) => n + p.qty, 0);
  const dnSet = new Set(pk.map((p) => p.dn));
  const sentSet = new Set(pk.filter((p) => p.status === '已出库').map((p) => p.dn));
  const hasErr = pk.some((p) => p.error);
  const status = hasErr ? '包含发货异常' : sent === 0 ? '未发货' : sent < need ? '部分发货' : '全部发货';
  return { status, need, sent, dns: dnSet.size, sentDns: sentSet.size, text: `发货单 ${dnSet.size} 张 / 已出库 ${sentSet.size} 张` };
}

export function execAction(o: AfterSale) {
  return o.route ? ROUTE_LIBRARY[o.route].name : '—';
}
export function executionText(o: AfterSale) {
  if (!o.route || o.clean !== '清洗成功') return '—';
  if (['已撤回'].includes(o.state)) return '—';
  const steps = ROUTE_LIBRARY[o.route].steps;
  if (o.cur >= steps.length) return `${steps[steps.length - 1]}（${steps.length}/${steps.length}）`;
  return `${steps[o.cur]}（${o.cur + 1}/${steps.length}）`;
}
export function roleOfCurrent(o: AfterSale) {
  return o.closedBy || (o.state === '待决策' || o.state === '执行中' ? '订单岗' : '客服岗');
}

// ===== 拒收 / 取消 / 退款 规则 =====
function sumBySku(rows: { sku: string; qty: number }[]) {
  const r: Record<string, number> = {};
  rows.forEach((x) => (r[x.sku] = (r[x.sku] || 0) + x.qty));
  return r;
}
const claimedRejections = new Map<string, string>();

export function rejectionFacts(o: AfterSale) {
  const f = o.forward;
  const rows: { sku: string; qty: number; key: string }[] = [];
  f?.lines.forEach((l) => l.packages.filter((p) => p.status === '已拒收').forEach((p) => rows.push({ sku: l.sku, qty: p.qty, key: `${p.dn}|${l.id}` })));
  const requested = sumBySku(o.items.map((it) => ({ sku: it.sku, qty: it.qty })));
  const rejected = sumBySku(rows);
  const a = Object.keys(requested).sort();
  const b = Object.keys(rejected).sort();
  const sameProducts = rows.length > 0 && JSON.stringify(a) === JSON.stringify(b);
  const sameQuantity = sameProducts && a.every((k) => requested[k] === rejected[k]);
  const claimAvailable = rows.every((r) => !claimedRejections.has(r.key) || claimedRejections.get(r.key) === o.id);
  return { rejected: rows.length > 0, sameProducts, sameQuantity, claimAvailable, keys: rows.map((r) => r.key) };
}
export function rejectedRouteEligible(o: AfterSale) {
  const f = rejectionFacts(o);
  return o.type === '退货退款' && f.rejected && f.sameProducts && f.sameQuantity && f.claimAvailable;
}
export function decisionRoutes(o: AfterSale) {
  const R = ROUTE_LIBRARY;
  if (o.type === '仅退款') return [o.changedToRefund ? R.ROUTE_CHANGE_REFUND : R.ROUTE_AGREE_REFUND, R.ROUTE_ALREADY_REJECTED, R.ROUTE_CANCEL];
  return rejectedRouteEligible(o) ? [R.ROUTE_ALREADY_REJECTED] : [R.ROUTE_RETURN_REFUND, R.ROUTE_ALREADY_REJECTED, R.ROUTE_CANCEL];
}

export function cancelScope(o: AfterSale) {
  const f = o.forward;
  if (!f) return { available: false, orderOk: false, rows: [] as any[], eligible: [] as any[], blockReason: '正向订单及商品行待同步，无法确认取消范围' };
  const rows = o.items.map((it) => {
    const line = f.lines.find((l) => l.sku === it.sku);
    const shipped = line ? line.packages.filter((p) => p.status === '已出库').reduce((n, p) => n + p.qty, 0) : 0;
    let reason = '';
    if (!line) reason = '未映射到唯一正向订单行';
    else if (it.qty !== line.qty) reason = '申请数量与正向订单行数量不一致，不支持部分数量取消';
    else if (shipped > 0) reason = '商品行已出库，不可取消';
    else if (f.orderStatus !== '可取消') reason = '正向订单状态不支持取消';
    else if (f.partialRefund) reason = '部分退款不支持取消订单';
    return { item: it, line, lineId: line?.id ?? '', eligible: !!line && !reason, reason };
  });
  const covered = rows.length === f.lines.length && f.lines.every((l) => rows.some((r) => r.lineId === l.id));
  const orderOk = covered && rows.every((r) => r.eligible);
  const eligible = rows.filter((r) => r.eligible);
  const blockReason = orderOk ? '' : rows.find((r) => r.reason)?.reason ?? '没有可整行取消的商品';
  return { available: orderOk || (o.channel === 'Lazada' && eligible.length > 0), orderOk, rows, eligible, blockReason };
}

export function refundCeiling(o: AfterSale) {
  return +o.items.reduce((n, it) => n + it.paid, 0).toFixed(2);
}

export interface DecisionCtx {
  cancelMode: 'ORDER' | 'LINES';
  selectedLines: string[];
  amount: number;
  lineAmounts: Record<string, number>;
}
export interface Check {
  ok: boolean;
  label: string;
  message: string;
}
export function routeChecks(o: AfterSale, code: RouteKey, ctx: DecisionCtx): Check[] {
  if (code === 'ROUTE_ALREADY_REJECTED') {
    const f = rejectionFacts(o);
    return [
      { ok: f.rejected, label: '该售后单已拒收', message: '该申请单未拒收，不允许走拒收流程，请重新选择' },
      { ok: f.sameProducts, label: '退货商品与拒收商品一致', message: '退货商品不一致，无法发起拒收' },
      { ok: f.sameQuantity, label: '逐商品拒收数量与售后申请数量一致', message: '退货数量与拒收数量不一致，无法确认已拒收' },
      { ok: f.claimAvailable, label: '拒收单行未被其他售后重复匹配', message: '该拒收商品行已关联其他售后单，不能重复使用' },
    ];
  }
  if (code === 'ROUTE_CANCEL') {
    const sc = cancelScope(o);
    const sel = sc.rows.filter((r: any) => ctx.selectedLines.includes(r.lineId));
    const scopeOk = ctx.cancelMode === 'ORDER' ? sc.orderOk : sel.length > 0 && sel.every((r: any) => r.eligible);
    return [
      { ok: !!o.forward, label: '正向订单及取消范围数据完整', message: '正向订单或商品明细待同步，无法判断取消范围' },
      { ok: ctx.cancelMode !== 'LINES' || o.channel === 'Lazada', label: '渠道支持所选取消范围', message: 'Shopee 仅支持整单取消；Lazada 才支持完整商品行取消' },
      {
        ok: scopeOk,
        label: '取消范围为完整商品行且目标行未出库',
        message: ctx.cancelMode === 'ORDER' ? sc.blockReason || '当前售后未覆盖完整正向订单行和数量，不能整单取消' : '请选择一条或多条可取消的完整商品行；不支持行内部分数量',
      },
      { ok: !!o.forward && o.forward.orderStatus === '可取消' && !o.forward.partialRefund, label: '正向订单状态允许取消，且非部分退款', message: '正向订单状态不支持取消或为部分退款' },
    ];
  }
  if (code === 'ROUTE_RETURN_REFUND') {
    return [
      { ok: !!o.forward, label: '已唯一关联正向订单', message: '正向订单未关联，无法发起退货退款' },
      { ok: o.items.every((it) => it.qty + it.refunded <= it.buy), label: '售后数量未超过原商品行可退数量', message: '售后数量超过可退数量' },
    ];
  }
  if (code === 'ROUTE_AGREE_REFUND') {
    return [
      { ok: o.amount <= refundCeiling(o), label: '申请退款金额不超过原商品行实付金额', message: '申请退款金额超过原商品行实付金额' },
      { ok: o.items.every((it) => it.refund + it.refunded <= it.paid), label: '按原商品行跨售后累计金额校验', message: '跨售后累计退款金额超过实付金额' },
    ];
  }
  // CHANGE_REFUND
  const amounts = o.items.length === 1 ? [ctx.amount] : o.items.map((it) => ctx.lineAmounts[it.line] || 0);
  return [
    { ok: amounts.every((a) => a > 0), label: '每个商品行退款金额大于 0', message: '请填写有效的退款金额' },
    { ok: o.items.every((it, i) => (amounts[i] || 0) + it.refunded <= it.paid), label: '按原商品行跨售后累计金额不超过实付金额', message: '退款金额超过原商品行实付金额' },
  ];
}

// ===== 状态流转 =====
export function canAudit(o: AfterSale, can: boolean) {
  return can && o.clean === '清洗成功' && o.state === '待审核';
}
export function canDecide(o: AfterSale, can: boolean) {
  return can && o.clean === '清洗成功' && o.state === '待决策';
}
export function canClose(o: AfterSale, can: boolean) {
  return can && !CLOSED_STATES.includes(o.state) && o.state !== '已拒绝' && o.state !== '—';
}

export function auditSubmit(o: AfterSale, kind: '同意申请' | '拒绝申请' | '仅退款', remark: string) {
  if (kind === '拒绝申请') {
    o.state = '已拒绝';
    o.rejectRemark = remark;
    o.callbacks = [];
    o.remain = '—';
    logAfterSale(o, '客服岗', '拒绝售后申请', `拒绝备注：${remark}；平台无需回传`);
  } else if (kind === '仅退款') {
    o.state = '待决策';
    o.type = '仅退款';
    o.changedToRefund = true;
    logAfterSale(o, '客服岗', '改为仅退款并同意', `MSC 类型改为仅退款；进入待决策；Make Decision 填写金额。${remark ? '备注：' + remark : ''}`);
  } else {
    o.state = '待决策';
    logAfterSale(o, '客服岗', '同意申请', `进入订单管理岗 Make Decision。${remark ? '备注：' + remark : ''}`);
  }
}

export function closeSubmit(o: AfterSale, role: string, reason: string) {
  o.state = '已关闭';
  o.closedBy = role;
  o.closedReason = reason;
  o.remain = '—';
  logAfterSale(o, role, '关闭售后单', `关闭原因：${reason}`);
}

function callbackActionOf(code: RouteKey) {
  return code === 'ROUTE_RETURN_REFUND' ? 'agreeRefund' : code === 'ROUTE_AGREE_REFUND' ? '同意仅退款' : '';
}

export function decisionSubmit(o: AfterSale, code: RouteKey, ctx: DecisionCtx) {
  const r = ROUTE_LIBRARY[code];
  o.route = code;
  o.cur = 0;
  o.nodeFailed = false;
  if (code === 'ROUTE_ALREADY_REJECTED') {
    rejectionFacts(o).keys.forEach((k) => claimedRejections.set(k, o.id));
    o.state = '已关闭';
    o.closedBy = '订单管理岗';
    o.closedReason = '已拒收';
    o.cur = r.steps.length;
    o.remain = '—';
    logAfterSale(o, '订单管理岗', 'Make Decision', '拒收单存在、商品集合和逐商品数量复核通过，拒收单行已幂等关联；关闭售后单');
    return;
  }
  o.state = '执行中';
  if (code === 'ROUTE_CANCEL') {
    const sc = cancelScope(o);
    o.cancelPayload = { scope: ctx.cancelMode, lineIds: ctx.cancelMode === 'ORDER' ? sc.rows.map((x: any) => x.lineId) : ctx.selectedLines };
  }
  if (code === 'ROUTE_CHANGE_REFUND') {
    o.decisionRefund = o.items.length === 1 ? ctx.amount : o.items.reduce((n, it) => n + (ctx.lineAmounts[it.line] || 0), 0);
  }
  const act = callbackActionOf(code);
  o.callbacks = o.channel === 'Lazada' && act ? [{ action: act, status: '待回传' }] : [];
  logAfterSale(o, '订单管理岗', 'Make Decision', `选择路线：${r.name}${code === 'ROUTE_CANCEL' ? '；范围：' + (ctx.cancelMode === 'ORDER' ? '整单取消' : '按商品行取消') : ''}${code === 'ROUTE_CHANGE_REFUND' ? '；退款金额 SGD ' + o.decisionRefund.toFixed(2) : ''}`);
}

/** 模拟当前执行节点成功 */
export function nodeSucceed(o: AfterSale) {
  if (!o.route || o.state !== '执行中') return;
  const steps = ROUTE_LIBRARY[o.route].steps;
  logAfterSale(o, 'MSC 系统', '节点执行', `${steps[o.cur]} 执行成功`);
  o.cur += 1;
  o.nodeFailed = false;
  if (o.cur >= steps.length) {
    o.state = '已完成';
    o.remain = '—';
    o.callbacks.forEach((c) => (c.status = '回传成功'));
    logAfterSale(o, 'MSC 系统', '售后完成', o.callbacks.length ? '全部节点完成；已向平台回传结果' : '全部节点完成；无需回传');
  }
}
export function nodeFail(o: AfterSale) {
  if (!o.route || o.state !== '执行中') return;
  o.nodeFailed = true;
  logAfterSale(o, 'MSC 系统', '节点执行', `${ROUTE_LIBRARY[o.route].steps[o.cur]} 执行失败，保持执行中等待处理`, '失败');
}
/** 模拟买家撤回售后 */
export function withdraw(o: AfterSale) {
  if (CLOSED_STATES.includes(o.state) || o.state === '已拒绝' || o.state === '撤回售后失败') return false;
  if (o.state === '执行中') {
    o.state = '撤回售后失败';
    logAfterSale(o, '平台', '买家撤回售后', '已 Make Decision 进入执行，撤回失败；不暂停或回滚原路线', '失败');
  } else {
    o.state = '已撤回';
    o.remain = '—';
    logAfterSale(o, '平台', '买家撤回售后', '买家撤回售后申请，售后单已撤回');
  }
  return true;
}

/** 重新清洗：第一次必填字段异常 → 关联失败；之后恢复 */
export function recleanOrder(o: AfterSale): { ok: boolean; msg: string } {
  if (o.clean !== '清洗失败') return { ok: false, msg: '' };
  o.manualCleanCount += 1;
  logAfterSale(o, '异常处理岗', '重新清洗', `第 ${o.manualCleanCount} 次：使用当前平台原始数据，从字段校验开始执行完整清洗与正向订单关联`, '处理中');
  if (o.exceptionType === '必填字段校验失败' && o.manualCleanCount === 1) {
    o.exceptionType = '未找到正向订单';
    o.failReason = '字段校验已通过；后续正向订单关联失败，未查询到对应正向订单';
    logAfterSale(o, 'MSC 系统', '重新清洗结果', '字段校验通过，但正向订单关联失败；保留清洗失败并显示最新异常', '失败');
    return { ok: false, msg: '重新清洗未完成：本次在正向订单关联步骤失败' };
  }
  o.clean = '清洗成功';
  o.recovered = true;
  o.forward = mkForward(`R${o.id.slice(-5)}`, o.items, 'unshipped');
  o.state = '待审核';
  o.remain = '3天0小时';
  logAfterSale(o, 'MSC 系统', '重新清洗结果', '清洗与正向订单关联成功，进入待审核');
  return { ok: true, msg: '重新清洗成功，已进入待审核' };
}

export const stageOfException = (t: string) => (t === '未找到正向订单' ? '正向订单关联失败' : '售后主单字段清洗失败');

export function rawPayload(o: AfterSale) {
  return o.channel === 'Shopee'
    ? { error: '', response: { return_sn: o.returnSn, order_sn: o.orderNo, return_solution: o.type === '仅退款' ? 1 : 0, status: 'REQUESTED', refund_amount: o.amount, reason: o.reason, item: o.items.map((i) => ({ item_id: i.line, sku: i.sku, amount: i.qty })) }, raw_payload_saved: true }
    : { code: '0', data: { reverseOrderId: o.returnSn, tradeOrderId: o.orderNo, reverseType: o.type === '仅退款' ? 'CANCEL' : 'RETURN', refundAmount: o.amount, reason: o.reason, reverseOrderLines: o.items.map((i) => ({ sku: i.sku, quantity: i.qty })) }, raw_payload_saved: true };
}
