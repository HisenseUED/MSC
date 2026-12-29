/**
 * 业务动作（mock）。开发交付时替换成接口调用。
 */
import { reactive } from 'vue';
import { TODAY, currentDistributor, daysBetween, formatMoney, nextId, nowText, occupiedByOtherOperator, store } from './store';
import type { CreditLine, SignStatus } from './types';

export interface RepayItem {
  creditId: string;
  amount: number;
}

export interface RepayOrder {
  id: string;
  accountId: string;
  items: RepayItem[];
  total: number;
  method: 'online' | 'offline';
  status: 'unpaid' | 'paid' | 'pendingConfirm';
  createdAt: string;
  voucherName?: string;
}

export const repayOrders = reactive<RepayOrder[]>([]);

/** 分销商在某运营商伞下的授信（还款页数据源） */
export const creditsOfAccount = (accountId: string) => {
  const acc = store.accounts.find((a) => a.id === accountId);
  if (!acc) return [];
  return store.credits.filter(
    (c) => c.customerCode === currentDistributor.code && c.operatorCode === acc.operatorCode && c.enabled,
  );
};

export const creditState = (c: CreditLine) => {
  const left = daysBetween(TODAY, c.dueDate);
  if (c.used > 0 && left < 0) return { text: '已逾期', color: 'danger' as const, left };
  if (c.used > 0 && left <= 5) return { text: `${left} 天后到期`, color: 'warning' as const, left };
  return { text: '铺借中', color: 'info' as const, left };
};

export const createRepayOrder = (accountId: string, items: RepayItem[], method: RepayOrder['method'], voucherName?: string) => {
  const order: RepayOrder = {
    id: nextId('RP'),
    accountId,
    items,
    total: items.reduce((s, i) => s + i.amount, 0),
    method,
    status: method === 'online' ? 'unpaid' : 'pendingConfirm',
    createdAt: nowText(),
    voucherName,
  };
  // PRD：关闭支付页后只能重新建单，之前的未支付单自动关闭
  for (let i = repayOrders.length - 1; i >= 0; i--) {
    if (repayOrders[i].accountId === accountId && repayOrders[i].status === 'unpaid') repayOrders.splice(i, 1);
  }
  repayOrders.push(order);
  return order;
};

/**
 * 线上支付成功：还原铺借额度、记「铺借还款-充值」流水。
 * 若铺借钱包为「待还款」且欠款清零 → 恢复启用，其余钱包同步恢复，并顺延额度有效期。
 * 顺延规则：PRD 写作 C+(A-B)，按语义理解为「还款日 C + 原授信期限（B-A）」，已在交付说明中标注待确认。
 */
export const settleRepayOrder = (orderId: string) => {
  const order = repayOrders.find((o) => o.id === orderId);
  if (!order || order.status === 'paid') return;
  order.status = 'paid';
  const acc = store.accounts.find((a) => a.id === order.accountId)!;
  const creditWallet = acc.wallets.find((w) => w.type === 'credit')!;

  order.items.forEach((item) => {
    const credit = store.credits.find((c) => c.id === item.creditId)!;
    credit.used = Math.max(0, credit.used - item.amount);
    credit.productLines.forEach((pl) => {
      const bucket = creditWallet.buckets.find((b) => b.scope === pl);
      if (bucket) bucket.balance = (bucket.creditLimit ?? credit.limit) - credit.used;
    });
    store.transactions.unshift({
      id: nextId('t'), accountId: acc.id, wallet: 'credit', category: '充值', subType: '铺借还款-充值',
      amount: item.amount, time: nowText(), orderNo: order.id, model: credit.productLines.join('、'), scope: credit.productLines.join('、'), serialNo: nextId('LS2026110500'), status: '成功',
    });
    store.creditLogs.unshift({
      id: nextId('lg'), creditId: credit.id, time: nowText(), operator: `${currentDistributor.name}（分销商）`, action: '还款',
      changes: [{ field: '欠款', from: formatMoney(credit.used + item.amount), to: formatMoney(credit.used) }],
    });
  });

  const stillOwing = creditsOfAccount(acc.id).some((c) => c.used > 0 && daysBetween(TODAY, c.dueDate) < 0);
  if (creditWallet.status === 'pendingRepay' && !stillOwing) {
    creditWallet.status = 'enabled';
    acc.wallets.forEach((w) => {
      if (w.status === 'disabled') w.status = 'enabled';
    });
    creditsOfAccount(acc.id).forEach((c) => {
      if (daysBetween(TODAY, c.dueDate) < 0) {
        const term = daysBetween(c.openDate, c.dueDate);
        const d = new Date(TODAY);
        d.setDate(d.getDate() + term);
        c.dueDate = d.toISOString().slice(0, 10);
        creditWallet.buckets.forEach((b) => {
          if (c.productLines.includes(b.scope)) b.dueDate = c.dueDate;
        });
      }
    });
  }
};

/** 授信保存前校验：同一客户同一品线只能一条；同一品线只能被一个运营商维护 */
export const validateCreditLines = (customerCode: string, lines: string[], selfId?: string) => {
  for (const pl of lines) {
    const other = occupiedByOtherOperator.find((o) => o.customerCode === customerCode && o.productLine === pl);
    if (other) return `「${pl}」已由${other.operatorName}维护，不能重复授信`;
    const dup = store.credits.find((c) => c.id !== selfId && c.customerCode === customerCode && c.productLines.includes(pl));
    if (dup) return `该客户的「${pl}」已有授信（${dup.creditNo}），请直接编辑`;
  }
  return '';
};

export const syncSignStatus = () => {
  let changed = 0;
  store.merchants.forEach((m) => {
    if (m.status === 'reviewing') {
      m.status = 'success' as SignStatus;
      m.merchantNo = `8983102500${Math.floor(10000 + Math.random() * 89999)}`;
      changed++;
    }
  });
  if (changed && !store.merchants.some((m) => m.isReceiving)) {
    const first = store.merchants.find((m) => m.status === 'success');
    if (first) first.isReceiving = true;
  }
  return changed;
};

export const setReceiving = (id: string) => {
  store.merchants.forEach((m) => {
    m.isReceiving = m.id === id;
  });
};

// ---------- 账务归属转移（P2）----------
export interface TransferItem {
  bucketId: string;
  amount: number;
}

/**
 * 发起账务归属转移：冻结金额进预占，状态「待新运营商确认」，并计入转款清账记录（txType=transfer）。
 * PRD：除铺借额度外均可转移；部分转移按入账先后扣减（demo 直接扣余额）。
 */
export const createTransfer = (merchantId: string, toOperatorName: string, items: TransferItem[]) => {
  const m = store.merchantAccounts.find((x) => x.id === merchantId);
  if (!m) return 0;
  let count = 0;
  items.forEach((it) => {
    if (it.amount <= 0) return;
    const bucket = m.buckets.find((b) => b.id === it.bucketId);
    if (!bucket) return;
    bucket.balance = Math.max(0, bucket.balance - it.amount); // 冻结进预占（demo 直接减）
    store.ledgers.unshift({
      id: nextId('lr'), txType: 'transfer', status: 'pendingNewOperator',
      customerCode: m.code, customerName: m.name, salesOrg: m.salesOrg,
      wallet: bucket.wallet, scope: bucket.scope, amount: it.amount, toOperator: toOperatorName, time: nowText(),
    });
    count++;
  });
  return count;
};

// ---------- 分销商现金退款（P2）----------
export interface RefundItem {
  bucketId: string;
  amount: number;
  /** 关联订单是否超过 180 天 */
  over180: boolean;
}

/**
 * 发起退款：排除返利钱包；未超 180 天走电子收银台直退（状态「已退」）；
 * 有任一超 180 天则推送任务给运营商（状态「待确认」，需上传凭证）。返回 { refunded, pending }。
 */
export const createRefund = (merchantId: string, items: RefundItem[], voucherName?: string) => {
  const m = store.merchantAccounts.find((x) => x.id === merchantId);
  if (!m) return { refunded: 0, pending: 0 };
  let refunded = 0, pending = 0;
  items.forEach((it) => {
    if (it.amount <= 0) return;
    const bucket = m.buckets.find((b) => b.id === it.bucketId);
    if (!bucket || bucket.wallet === 'rebate') return; // 返利不退
    bucket.balance = Math.max(0, bucket.balance - it.amount);
    const over = it.over180;
    store.ledgers.unshift({
      id: nextId('lr'), txType: 'refund', status: over ? 'pendingConfirm' : 'refunded',
      customerCode: m.code, customerName: m.name, salesOrg: m.salesOrg,
      wallet: bucket.wallet, scope: bucket.scope, amount: it.amount, time: nowText(),
    });
    if (over) pending++;
    else refunded++;
  });
  void voucherName;
  return { refunded, pending };
};
