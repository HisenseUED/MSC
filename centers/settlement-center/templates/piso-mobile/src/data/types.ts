/** 钱包类型：口径以 PRD 为准 */
export type WalletType = 'prepay' | 'rebate' | 'card' | 'cash' | 'credit';

export const WALLET_LABEL: Record<WalletType, string> = {
  prepay: '预付款',
  rebate: '返利',
  card: '充值卡',
  cash: '现金',
  credit: '铺借',
};

/** 钱包状态：启用 / 禁用 / 待还款（铺借到期且有欠款） / 未签约（运营商未签银联时） */
export type WalletStatus = 'enabled' | 'disabled' | 'pendingRepay' | 'unsigned';

export const WALLET_STATUS: Record<WalletStatus, { text: string; color: 'success' | 'default' | 'danger' | 'warning' }> = {
  enabled: { text: '启用', color: 'success' },
  disabled: { text: '禁用', color: 'default' },
  pendingRepay: { text: '待还款', color: 'danger' },
  unsigned: { text: '未签约', color: 'warning' },
};

/** 钱包按物料组 / 品线拆分的余额明细 */
export interface WalletBucket {
  id: string;
  /** 物料组（返利、充值卡）或品线（铺借）或「通用」（预付款、现金） */
  scope: string;
  balance: number;
  /** 预占金额：订单已提交未支付 */
  reserved: number;
  /** 仅铺借 */
  creditLimit?: number;
  dueDate?: string;
}

export interface Wallet {
  type: WalletType;
  status: WalletStatus;
  buckets: WalletBucket[];
}

/** 分销商在某个上级运营商伞下的资金账户（钱包维度是「分销商-运营商」） */
export interface OperatorAccount {
  id: string;
  operatorCode: string;
  operatorName: string;
  salesOrgs: string[];
  /** 该运营商负责的物料组 / 品线 */
  scopes: string[];
  wallets: Wallet[];
}

export type TxDirection = 'in' | 'out';

export interface Transaction {
  id: string;
  accountId: string;
  wallet: WalletType;
  /** 交易大类 / 小类 */
  category: string;
  subType: string;
  amount: number;
  time: string;
  /** 订单号（必有） */
  orderNo: string;
  /** 型号（必有） */
  model: string;
  scope: string;
  serialNo: string;
  status: '成功' | '处理中';
}

/** 授信（铺借额度），由运营商维护，维度：客户 + 品线 */
export interface CreditLine {
  id: string;
  creditNo: string;
  customerCode: string;
  customerName: string;
  salesOrg: string;
  operatorCode: string;
  productLines: string[];
  limit: number;
  /** 已用 = 欠款 */
  used: number;
  /** 运营商维护额度的日期 A */
  openDate: string;
  /** 额度到期日 B */
  dueDate: string;
  createdAt: string;
  enabled: boolean;
  /** 新建时多选的所属销售组织（缺省取 salesOrg） */
  salesOrgs?: string[];
  /** 是否自动续期 */
  autoRenew?: boolean;
}

export interface CreditLog {
  id: string;
  creditId: string;
  time: string;
  operator: string;
  action: '新建' | '编辑' | '关闭' | '开启' | '还款' | '到期';
  changes: { field: string; from?: string; to: string }[];
}

export type SignStatus = 'success' | 'reviewing' | 'failed';

export const SIGN_STATUS: Record<SignStatus, { text: string; color: 'success' | 'info' | 'danger' }> = {
  success: { text: '签约成功', color: 'success' },
  reviewing: { text: '审核中', color: 'info' },
  failed: { text: '资料验证失败', color: 'danger' },
};

export interface Merchant {
  id: string;
  merchantNo?: string;
  merchantName: string;
  status: SignStatus;
  isReceiving: boolean;
  settle: 'T+0' | 'T+1';
  /** 收款银行账号 */
  bankAccount: string;
  failReason?: string;
  createdAt: string;
}

export interface Customer {
  code: string;
  name: string;
  salesOrg: string;
}

/** 分销商上账：运营商手工给分销商预付款钱包加钱 */
export type PostingStatus = 'success' | 'processing' | 'failed';

export const POSTING_STATUS: Record<PostingStatus, { text: string; color: 'success' | 'info' | 'danger' }> = {
  success: { text: '成功', color: 'success' },
  processing: { text: '处理中', color: 'info' },
  failed: { text: '失败', color: 'danger' },
};

export interface PostingRecord {
  id: string;
  customerCode: string;
  customerName: string;
  amount: number;
  status: PostingStatus;
  time: string;
  /** 来源：手工上账 */
  source: string;
  failReason?: string;
}

/** 商家（账务归属转移 / 现金退款的列表对象），带各钱包按物料组的余额 */
export interface MerchantAccount {
  id: string;
  code: string;
  name: string;
  salesOrg: string;
  /** 各物料组可转移 / 可退款余额 */
  /** scope = 物料组名称；materialCode = 物料组编码 */
  buckets: { id: string; wallet: WalletType; scope: string; balance: number; materialCode?: string }[];
}

/** 转款清账记录：退款 + 账务归属转移两类交易的统一跟踪表 */
export type LedgerTxType = 'refund' | 'transfer';

export const LEDGER_TX_TYPE: Record<LedgerTxType, { text: string; color: 'warning' | 'primary' }> = {
  refund: { text: '退款', color: 'warning' },
  transfer: { text: '转款', color: 'primary' },
};

/** 状态：待退 / 待确认 / 待新运营商确认 / 已退 / 已确认 / 已拒绝 */
export type LedgerStatus = 'pendingRefund' | 'pendingConfirm' | 'pendingNewOperator' | 'refunded' | 'confirmed' | 'rejected';

export const LEDGER_STATUS: Record<LedgerStatus, { text: string; color: 'warning' | 'info' | 'success' | 'danger' }> = {
  pendingRefund: { text: '待退', color: 'warning' },
  pendingConfirm: { text: '待确认', color: 'info' },
  pendingNewOperator: { text: '待新运营商确认', color: 'info' },
  refunded: { text: '已退', color: 'success' },
  confirmed: { text: '已确认', color: 'success' },
  rejected: { text: '已拒绝', color: 'danger' },
};

export interface LedgerRecord {
  id: string;
  txType: LedgerTxType;
  status: LedgerStatus;
  customerCode: string;
  customerName: string;
  salesOrg: string;
  wallet: WalletType;
  scope: string;
  amount: number;
  /** 转移时：目标运营商 */
  toOperator?: string;
  time: string;
}

/** 分销商资金总览（原型：分销商资金-APP 屏 1）：运营商视角下伞下每个分销商的四类钱包余额 */
export interface FundDistributor {
  id: string;
  name: string;
  /** 已开通 / 已逾期（铺借到期且有欠款） */
  status: 'opened' | 'overdue';
  /** 所属营销中心 / 运营商 */
  operatorName: string;
  /** 下钻明细、流水使用的钱包账户 */
  accountId: string;
  prepay: number;
  rebate: number;
  card: number;
  /** 铺借应收（欠款为负） */
  credit: number;
}
