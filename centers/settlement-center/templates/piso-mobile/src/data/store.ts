/**
 * Demo 内存数据（mock）。所有页面共用这一份 reactive 状态，页面间操作结果可以互相看到。
 * 开发交付时，把这里替换成接口调用即可，页面结构不变。
 *
 * 演示日期以 2026-11-05 为「今天」。
 */
import { reactive } from 'vue';
import type {
  FundDistributor, CreditLine, CreditLog, Customer, LedgerRecord, Merchant, MerchantAccount, OperatorAccount, PostingRecord, Transaction } from './types';

export const TODAY = '2026-11-05';

/** 当前登录分销商（分销商视角页面使用） */
export const currentDistributor = {
  code: '22062719',
  name: '郑州鑫达家电商行',
};

/** 当前登录运营商（运营商视角页面使用） */
export const currentOperator = {
  code: '2164663',
  name: '青岛智达电器有限公司',
};

/** PRD 规定的可选品线（后台对应品牌，前台不展示品牌） */
export const PRODUCT_LINES = ['海信电视', '东芝电视', '海信冰箱', '海信冷柜', '海信洗衣机', '海信空调', '科龙空调', '璀璨家中', '容声冰箱', '容声冷柜'];

/** 运营商伞下分销商（新建授信时只能从这里选） */
export const customers: Customer[] = [
  { code: '22062719', name: '郑州鑫达家电商行', salesOrg: '股份郑州(2301)' },
  { code: '22062726', name: '安克创新科技股份有限公司', salesOrg: '股份成都(2302)' },
  { code: '22062731', name: '三川智慧科技股份有限公司', salesOrg: '股份成都(2302)' },
  { code: '22062745', name: '开封华联电器专营店', salesOrg: '股份郑州(2301)' },
  { code: '22062750', name: '洛阳新天地家电城', salesOrg: '空调郑州(3301)' },
  { code: '22062733', name: '烟台宏远电器', salesOrg: '股份郑州(2301)' },
  { code: '22062740', name: '潍坊锦程商贸', salesOrg: '股份郑州(2301)' },
  { code: '22062755', name: '临沂华盛电器', salesOrg: '空调郑州(3301)' },
  { code: '22062760', name: '淄博特丽商贸', salesOrg: '冰箱郑州(4301)' },
  { code: '2164663', name: '中山市智悦美电器有限责任公司', salesOrg: '股份郑州(2301)' },
  { code: '2164701', name: '济南瑞通商贸', salesOrg: '股份成都(2302)' },
  { code: '22062766', name: '许昌万家乐电器行', salesOrg: '股份郑州(2301)' },
  { code: '22062771', name: '新乡鸿运家电连锁', salesOrg: '空调郑州(3301)' },
  { code: '22062778', name: '焦作恒信电器商行', salesOrg: '冰箱郑州(4301)' },
  { code: '22062783', name: '商丘华美家电广场', salesOrg: '股份郑州(2301)' },
  { code: '22062790', name: '南阳宛城电器总汇', salesOrg: '空调郑州(3301)' },
  { code: '22062796', name: '周口聚福家电专营店', salesOrg: '股份郑州(2301)' },
];

/** 其他运营商已占用的「客户 + 品线」：同一品线只能被一个运营商维护 */
export const occupiedByOtherOperator: { customerCode: string; productLine: string; operatorName: string }[] = [
  { customerCode: '22062719', productLine: '海信冰箱', operatorName: '济南瑞通商贸有限公司' },
  { customerCode: '22062719', productLine: '容声冰箱', operatorName: '济南瑞通商贸有限公司' },
];

const accounts: OperatorAccount[] = [
  {
    id: 'acc-b1',
    operatorCode: '2164663',
    operatorName: '青岛智达电器有限公司',
    salesOrgs: ['股份郑州(2301)', '空调郑州(3301)'],
    scopes: ['海信电视', '东芝电视', '海信空调'],
    wallets: [
      {
        type: 'prepay',
        status: 'enabled',
        buckets: [{ id: 'b1-pre', scope: '通用', balance: 128640.5, reserved: 6000 }],
      },
      {
        type: 'rebate',
        status: 'enabled',
        buckets: [
          { id: 'b1-reb-1', scope: '海信电视-激光', balance: 2800, reserved: 0 },
          { id: 'b1-reb-2', scope: '海信电视-平板', balance: 1500, reserved: 300 },
          { id: 'b1-reb-3', scope: '海信空调-挂机', balance: 0, reserved: 0 },
        ],
      },
      {
        type: 'card',
        status: 'enabled',
        buckets: [
          { id: 'b1-card-1', scope: '海信电视-平板', balance: 20000, reserved: 0 },
          { id: 'b1-card-2', scope: '海信空调-柜机', balance: 5000, reserved: 0 },
        ],
      },
      { type: 'cash', status: 'enabled', buckets: [{ id: 'b1-cash', scope: '通用', balance: 0, reserved: 0 }] },
      {
        type: 'credit',
        status: 'enabled',
        buckets: [
          { id: 'b1-cr-1', scope: '海信电视', balance: 320000, reserved: 0, creditLimit: 500000, dueDate: '2026-11-09' },
          { id: 'b1-cr-2', scope: '海信空调', balance: 95000, reserved: 0, creditLimit: 300000, dueDate: '2026-12-31' },
        ],
      },
    ],
  },
  {
    id: 'acc-b2',
    operatorCode: '2164701',
    operatorName: '济南瑞通商贸有限公司',
    salesOrgs: ['冰箱郑州(4301)'],
    scopes: ['海信冰箱', '容声冰箱'],
    wallets: [
      // 铺借到期且有欠款 → 铺借「待还款」，其余钱包全部禁用（PRD 钱包管理 · 功能描述 5）
      { type: 'prepay', status: 'disabled', buckets: [{ id: 'b2-pre', scope: '通用', balance: 12000, reserved: 0 }] },
      {
        type: 'rebate',
        status: 'disabled',
        buckets: [{ id: 'b2-reb-1', scope: '海信冰箱-多门', balance: 900, reserved: 0 }],
      },
      { type: 'card', status: 'disabled', buckets: [{ id: 'b2-card-1', scope: '容声冰箱-对开门', balance: 3000, reserved: 0 }] },
      { type: 'cash', status: 'disabled', buckets: [{ id: 'b2-cash', scope: '通用', balance: 0, reserved: 0 }] },
      {
        type: 'credit',
        status: 'pendingRepay',
        buckets: [
          { id: 'b2-cr-1', scope: '海信冰箱', balance: 0, reserved: 0, creditLimit: 200000, dueDate: '2026-11-03' },
          { id: 'b2-cr-19', scope: '容声冰箱', balance: 90000, reserved: 0, creditLimit: 150000, dueDate: '2026-11-20' },
          { id: 'b2-cr-20', scope: '海信冷柜', balance: 80000, reserved: 0, creditLimit: 200000, dueDate: '2026-12-15' },
          { id: 'b2-cr-21', scope: '海信洗衣机、容声冷柜', balance: 85000, reserved: 0, creditLimit: 120000, dueDate: '2026-11-28' },
          { id: 'b2-cr-22', scope: '东芝电视', balance: 0, reserved: 0, creditLimit: 80000, dueDate: '2026-11-02' },
          { id: 'b2-cr-23', scope: '璀璨家中', balance: 210000, reserved: 0, creditLimit: 300000, dueDate: '2027-01-10' },
        ],
      },
    ],
  },
];

const credits: CreditLine[] = [
  // —— 当前分销商名下（还款页使用） ——
  {
    id: 'cr-1', creditNo: 'PJ-2026-0012', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '股份郑州(2301)',
    operatorCode: '2164663', productLines: ['海信电视'], limit: 500000, used: 180000,
    openDate: '2026-08-11', dueDate: '2026-11-09', createdAt: '2026-08-11', enabled: true,
  },
  {
    id: 'cr-2', creditNo: 'PJ-2026-0013', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '空调郑州(3301)',
    operatorCode: '2164663', productLines: ['海信空调'], limit: 300000, used: 205000,
    openDate: '2026-09-01', dueDate: '2026-12-31', createdAt: '2026-09-01', enabled: true,
  },
  {
    id: 'cr-3', creditNo: 'PJ-2026-0021', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '冰箱郑州(4301)',
    operatorCode: '2164701', productLines: ['海信冰箱'], limit: 200000, used: 200000,
    openDate: '2026-08-05', dueDate: '2026-11-03', createdAt: '2026-08-05', enabled: true,
  },
  {
    id: 'cr-19', creditNo: 'PJ-2026-0033', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '冰箱郑州(4301)',
    operatorCode: '2164701', productLines: ['容声冰箱'], limit: 150000, used: 60000,
    openDate: '2026-08-20', dueDate: '2026-11-20', createdAt: '2026-08-20', enabled: true,
  },
  {
    id: 'cr-20', creditNo: 'PJ-2026-0034', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '冰箱郑州(4301)',
    operatorCode: '2164701', productLines: ['海信冷柜'], limit: 200000, used: 120000,
    openDate: '2026-09-05', dueDate: '2026-12-15', createdAt: '2026-09-05', enabled: true,
  },
  {
    id: 'cr-21', creditNo: 'PJ-2026-0035', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '冰箱郑州(4301)',
    operatorCode: '2164701', productLines: ['海信洗衣机', '容声冷柜'], limit: 120000, used: 35000,
    openDate: '2026-09-12', dueDate: '2026-11-28', createdAt: '2026-09-12', enabled: true,
  },
  {
    id: 'cr-22', creditNo: 'PJ-2026-0036', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '股份成都(2302)',
    operatorCode: '2164701', productLines: ['东芝电视'], limit: 80000, used: 80000,
    openDate: '2026-07-20', dueDate: '2026-11-02', createdAt: '2026-07-20', enabled: true,
  },
  {
    id: 'cr-23', creditNo: 'PJ-2026-0037', customerCode: '22062719', customerName: '郑州鑫达家电商行', salesOrg: '股份成都(2302)',
    operatorCode: '2164701', productLines: ['璀璨家中'], limit: 300000, used: 90000,
    openDate: '2026-10-08', dueDate: '2027-01-10', createdAt: '2026-10-08', enabled: true,
  },
  // —— 当前运营商伞下其他分销商（额度维护页使用） ——
  {
    id: 'cr-4', creditNo: 'PJ-2026-0015', customerCode: '22062726', customerName: '安克创新科技股份有限公司', salesOrg: '股份成都(2302)',
    operatorCode: '2164663', productLines: ['东芝电视', '海信电视'], limit: 100000, used: 42000,
    openDate: '2026-01-01', dueDate: '2026-12-01', createdAt: '2026-01-01', enabled: true,
  },
  {
    id: 'cr-5', creditNo: 'PJ-2026-0016', customerCode: '22062731', customerName: '三川智慧科技股份有限公司', salesOrg: '股份成都(2302)',
    operatorCode: '2164663', productLines: ['东芝电视'], limit: 50000, used: 0,
    openDate: '2026-01-01', dueDate: '2026-11-20', createdAt: '2026-01-01', enabled: true,
  },
  {
    id: 'cr-6', creditNo: 'PJ-2026-0018', customerCode: '22062745', customerName: '开封华联电器专营店', salesOrg: '股份郑州(2301)',
    operatorCode: '2164663', productLines: ['海信空调'], limit: 80000, used: 0,
    openDate: '2026-03-15', dueDate: '2026-09-30', createdAt: '2026-03-15', enabled: false,
  },
  {
    id: 'cr-7', creditNo: 'PJ-2026-0019', customerCode: '22062726', customerName: '安克创新科技股份有限公司', salesOrg: '股份成都(2302)',
    operatorCode: '2164663', productLines: ['海信冰箱'], limit: 2000, used: 0,
    openDate: '2026-02-01', dueDate: '2026-10-30', createdAt: '2026-02-01', enabled: true,
  },
  {
    id: 'cr-8', creditNo: 'PJ-2026-0022', customerCode: '22062731', customerName: '三川智慧科技股份有限公司', salesOrg: '股份成都(2302)',
    operatorCode: '2164663', productLines: ['海信电视', '海信冷柜'], limit: 120000, used: 30000,
    openDate: '2026-03-01', dueDate: '2027-01-15', createdAt: '2026-03-01', enabled: true,
  },
  {
    id: 'cr-9', creditNo: 'PJ-2026-0023', customerCode: '22062733', customerName: '烟台宏远电器', salesOrg: '股份郑州(2301)',
    operatorCode: '2164663', productLines: ['海信洗衣机', '海信冷柜'], limit: 80000, used: 15000,
    openDate: '2026-04-10', dueDate: '2026-12-20', createdAt: '2026-04-10', enabled: true,
  },
  {
    id: 'cr-10', creditNo: 'PJ-2026-0024', customerCode: '22062740', customerName: '潍坊锦程商贸', salesOrg: '股份郑州(2301)',
    operatorCode: '2164663', productLines: ['海信电视'], limit: 250000, used: 0,
    openDate: '2026-05-06', dueDate: '2027-03-01', createdAt: '2026-05-06', enabled: true,
  },
  {
    id: 'cr-11', creditNo: 'PJ-2026-0025', customerCode: '22062750', customerName: '洛阳新天地家电城', salesOrg: '空调郑州(3301)',
    operatorCode: '2164663', productLines: ['海信空调', '科龙空调'], limit: 600000, used: 360000,
    openDate: '2026-05-20', dueDate: '2026-11-12', createdAt: '2026-05-20', enabled: true,
  },
  {
    id: 'cr-12', creditNo: 'PJ-2026-0026', customerCode: '22062755', customerName: '临沂华盛电器', salesOrg: '空调郑州(3301)',
    operatorCode: '2164663', productLines: ['科龙空调'], limit: 150000, used: 0,
    openDate: '2026-06-02', dueDate: '2026-12-31', createdAt: '2026-06-02', enabled: true,
  },
  {
    id: 'cr-13', creditNo: 'PJ-2026-0027', customerCode: '22062760', customerName: '淄博特丽商贸', salesOrg: '冰箱郑州(4301)',
    operatorCode: '2164663', productLines: ['容声冰箱', '容声冷柜'], limit: 90000, used: 20000,
    openDate: '2026-06-18', dueDate: '2026-11-30', createdAt: '2026-06-18', enabled: true,
  },
  {
    id: 'cr-14', creditNo: 'PJ-2026-0028', customerCode: '22062766', customerName: '许昌万家乐电器行', salesOrg: '股份郑州(2301)',
    operatorCode: '2164663', productLines: ['璀璨家中'], limit: 300000, used: 0,
    openDate: '2026-07-03', dueDate: '2027-06-30', createdAt: '2026-07-03', enabled: true,
  },
  {
    id: 'cr-15', creditNo: 'PJ-2026-0029', customerCode: '22062771', customerName: '新乡鸿运家电连锁', salesOrg: '空调郑州(3301)',
    operatorCode: '2164663', productLines: ['海信空调'], limit: 200000, used: 50000,
    openDate: '2026-07-22', dueDate: '2026-11-08', createdAt: '2026-07-22', enabled: true,
  },
  {
    id: 'cr-16', creditNo: 'PJ-2026-0030', customerCode: '22062778', customerName: '焦作恒信电器商行', salesOrg: '冰箱郑州(4301)',
    operatorCode: '2164663', productLines: ['海信冰箱', '海信冷柜'], limit: 70000, used: 0,
    openDate: '2026-04-01', dueDate: '2026-10-15', createdAt: '2026-04-01', enabled: false,
  },
  {
    id: 'cr-17', creditNo: 'PJ-2026-0031', customerCode: '22062783', customerName: '商丘华美家电广场', salesOrg: '股份郑州(2301)',
    operatorCode: '2164663', productLines: ['海信电视', '东芝电视'], limit: 180000, used: 60000,
    openDate: '2026-08-08', dueDate: '2026-12-10', createdAt: '2026-08-08', enabled: true,
  },
  {
    id: 'cr-18', creditNo: 'PJ-2026-0032', customerCode: '22062790', customerName: '南阳宛城电器总汇', salesOrg: '空调郑州(3301)',
    operatorCode: '2164663', productLines: ['海信空调'], limit: 100000, used: 0,
    openDate: '2026-09-15', dueDate: '2027-02-28', createdAt: '2026-09-15', enabled: true,
  },
];

const creditLogs: CreditLog[] = [
  { id: 'lg-1', creditId: 'cr-1', time: '2026-08-11 09:20', operator: '张伟（运营商）', action: '新建', changes: [{ field: '额度', to: '¥500,000.00' }, { field: '到期日', to: '2026-11-09' }, { field: '品线', to: '海信电视' }] },
  { id: 'lg-2', creditId: 'cr-1', time: '2026-10-12 15:02', operator: '张伟（运营商）', action: '编辑', changes: [{ field: '额度', from: '¥400,000.00', to: '¥500,000.00' }] },
  { id: 'lg-3', creditId: 'cr-4', time: '2026-01-01 10:00', operator: '张伟（运营商）', action: '新建', changes: [{ field: '额度', to: '¥100,000.00' }, { field: '品线', to: '东芝电视、海信电视' }] },
  { id: 'lg-4', creditId: 'cr-6', time: '2026-10-01 00:00', operator: '系统', action: '到期', changes: [{ field: '状态', from: '开启', to: '关闭' }] },
];

const transactions: Transaction[] = [
  { id: 't1', accountId: 'acc-b1', wallet: 'credit', category: '消费', subType: '铺借支付', amount: -8600, time: '2026-10-18 11:05', orderNo: 'TOX300413805493', model: 'HZ65E5D', scope: '海信电视', serialNo: 'LS202610180001', status: '成功' },
  { id: 't2', accountId: 'acc-b1', wallet: 'prepay', category: '充值', subType: '预付款充值', amount: 50000, time: '2026-10-16 09:40', orderNo: 'TOX300413805470', model: 'HZ55E3D', scope: '通用', serialNo: 'LS202610160012', status: '成功' },
  { id: 't3', accountId: 'acc-b1', wallet: 'rebate', category: '入账', subType: '返利下发', amount: 1500, time: '2026-10-15 18:00', orderNo: 'TOX300413805466', model: 'LED43E2F', scope: '海信电视-平板', serialNo: 'LS202610150033', status: '成功' },
  { id: 't4', accountId: 'acc-b1', wallet: 'prepay', category: '消费', subType: '订单支付', amount: -21359.5, time: '2026-10-12 14:22', orderNo: 'TOX300413805412', model: 'HZ75U8KM', scope: '通用', serialNo: 'LS202610120007', status: '成功' },
  { id: 't5', accountId: 'acc-b1', wallet: 'credit', category: '充值', subType: '铺借还款-充值', amount: 30000, time: '2026-10-10 10:10', orderNo: 'TOX300413805398', model: 'KFR-35GW/E290-X1', scope: '海信空调', serialNo: 'LS202610100002', status: '成功' },
  { id: 't6', accountId: 'acc-b1', wallet: 'card', category: '充值', subType: '充值卡购买', amount: 20000, time: '2026-10-08 16:45', orderNo: 'TOX300413805356', model: 'HZ50A55', scope: '海信电视-平板', serialNo: 'LS202610080019', status: '成功' },
  { id: 't7', accountId: 'acc-b1', wallet: 'rebate', category: '消费', subType: '返利抵扣', amount: -1200, time: '2026-10-05 11:31', orderNo: 'TOX300413805301', model: '80L9K', scope: '海信电视-激光', serialNo: 'LS202610050044', status: '成功' },
  { id: 't8', accountId: 'acc-b1', wallet: 'prepay', category: '消费', subType: '订单支付', amount: -6000, time: '2026-10-03 09:15', orderNo: 'TOX300413805288', model: 'HZ85E7K', scope: '通用', serialNo: 'LS202610030003', status: '处理中' },
  { id: 't9', accountId: 'acc-b2', wallet: 'credit', category: '消费', subType: '铺借支付', amount: -200000, time: '2026-08-20 15:00', orderNo: 'TOX300413801002', model: 'BCD-500WMK1DPJ', scope: '海信冰箱', serialNo: 'LS202608200010', status: '成功' },
  { id: 't10', accountId: 'acc-b2', wallet: 'prepay', category: '充值', subType: '预付款充值', amount: 12000, time: '2026-08-02 10:00', orderNo: 'TOX300413800987', model: 'HZ65A57E', scope: '通用', serialNo: 'LS202608020004', status: '成功' },
];

const merchants: Merchant[] = [
  {
    id: 'm1', merchantNo: '898310250007114', merchantName: '青岛智达电器有限公司',
    status: 'success', isReceiving: true, settle: 'T+0', bankAccount: '6222 0216 0201 2345 678', createdAt: '2026-01-01',
  },
  {
    id: 'm2', merchantNo: '898310250007128', merchantName: '青岛智达电器有限公司（城阳店）',
    status: 'success', isReceiving: false, settle: 'T+1', bankAccount: '6228 4802 6612 3456 789', createdAt: '2026-05-12',
  },
  {
    id: 'm3', merchantName: '青岛智达电器有限公司',
    status: 'failed', isReceiving: false, settle: 'T+1', bankAccount: '6217 0002 1001 8765 432', failReason: '证照资料不全', createdAt: '2026-10-01',
  },
  {
    id: 'm4', merchantName: '青岛智达电器有限公司（李沧店）',
    status: 'reviewing', isReceiving: false, settle: 'T+0', bankAccount: '6214 8353 2109 6543 210', createdAt: '2026-11-04',
  },
];

const postings: PostingRecord[] = [
  { id: 'p1', customerCode: '2164663', customerName: '青岛智达电器', amount: 50000, status: 'success', time: '2026-11-05 09:32', source: '手工上账' },
  { id: 'p2', customerCode: '2164701', customerName: '济南瑞通商贸', amount: 30000, status: 'success', time: '2026-11-04 16:45', source: '手工上账' },
  { id: 'p3', customerCode: '22062733', customerName: '烟台宏远电器', amount: 20000, status: 'processing', time: '2026-11-04 11:20', source: '手工上账' },
  { id: 'p4', customerCode: '22062740', customerName: '潍坊锦程商贸', amount: 15000, status: 'success', time: '2026-11-03 15:08', source: '手工上账' },
  { id: 'p5', customerCode: '22062755', customerName: '临沂华盛电器', amount: 8000, status: 'failed', time: '2026-11-03 10:26', source: '手工上账', failReason: '分销商预付款钱包未启用' },
  { id: 'p6', customerCode: '22062760', customerName: '淄博特丽商贸', amount: 60000, status: 'success', time: '2026-11-02 14:12', source: '手工上账' },
];

// 账务归属转移 / 现金退款的商家列表（各物料组余额）
const merchantAccounts: MerchantAccount[] = [
  {
    id: 'ma1', code: '2164663', name: '中山市智悦美电器有限责任公司', salesOrg: '股份郑州(2301)',
    buckets: [
      { id: 'ma1-pre', wallet: 'prepay', scope: '商用显示器', materialCode: '1100104', balance: 2000 },
      { id: 'ma1-pre2', wallet: 'prepay', scope: '海信冰箱', materialCode: '1300101', balance: 1000 },
      { id: 'ma1-reb', wallet: 'rebate', scope: 'gorenje冰箱', materialCode: '1300205', balance: 4000 },
      { id: 'ma1-card', wallet: 'card', scope: '商用显示器', materialCode: '1100104', balance: 2000 },
      { id: 'ma1-card2', wallet: 'card', scope: '海信冰箱', materialCode: '1300101', balance: 2000 },
    ],
  },
  {
    id: 'ma2', code: '22062726', name: '安克创新科技股份有限公司', salesOrg: '股份郑州(2301)',
    buckets: [
      { id: 'ma2-pre', wallet: 'prepay', scope: '海信电视', materialCode: '1100101', balance: 3000 },
      { id: 'ma2-reb', wallet: 'rebate', scope: '海信空调-挂机', balance: 4000 },
    ],
  },
  {
    id: 'ma3', code: '22062719', name: '三川智慧科技股份有限公司', salesOrg: '股份成都(2302)',
    buckets: [
      { id: 'ma3-pre', wallet: 'prepay', scope: '海信空调', materialCode: '1500102', balance: 1200 },
      { id: 'ma3-card', wallet: 'card', scope: 'gorenje冰箱', materialCode: '1300205', balance: 800 },
    ],
  },
];

// 转款清账记录（退款 + 转移跟踪）
const ledgers: LedgerRecord[] = [
  { id: 'lr1', txType: 'refund', status: 'pendingRefund', customerCode: '22062719', customerName: '三川智慧科技股份有限公司', salesOrg: '股份成都(2302)', wallet: 'prepay', scope: 'gorenje冰箱', amount: 100, time: '2026-11-05 10:12' },
  { id: 'lr2', txType: 'refund', status: 'refunded', customerCode: '22062719', customerName: '三川智慧科技股份有限公司', salesOrg: '股份成都(2302)', wallet: 'prepay', scope: 'gorenje冰箱', amount: 100, time: '2026-11-04 09:40' },
  { id: 'lr3', txType: 'refund', status: 'pendingConfirm', customerCode: '22062719', customerName: '三川智慧科技股份有限公司', salesOrg: '股份成都(2302)', wallet: 'prepay', scope: 'gorenje冰箱', amount: 100, time: '2026-11-03 14:20' },
  { id: 'lr4', txType: 'transfer', status: 'pendingNewOperator', customerCode: '2164663', customerName: '中山市智悦美电器有限责任公司', salesOrg: '股份郑州(2301)', wallet: 'rebate', scope: 'gorenje冰箱', amount: 2000, toOperator: '济南瑞通商贸有限公司', time: '2026-11-03 11:05' },
  { id: 'lr5', txType: 'transfer', status: 'confirmed', customerCode: '2164663', customerName: '中山市智悦美电器有限责任公司', salesOrg: '股份郑州(2301)', wallet: 'prepay', scope: '通用', amount: 1500, toOperator: '济南瑞通商贸有限公司', time: '2026-11-02 16:30' },
  { id: 'lr6', txType: 'transfer', status: 'rejected', customerCode: '22062726', customerName: '安克创新科技股份有限公司', salesOrg: '股份郑州(2301)', wallet: 'prepay', scope: '通用', amount: 500, toOperator: '济南瑞通商贸有限公司', time: '2026-11-01 15:00' },
  { id: 'lr7', txType: 'refund', status: 'pendingConfirm', customerCode: '2164663', customerName: '中山市智悦美电器有限责任公司', salesOrg: '股份郑州(2301)', wallet: 'card', scope: '海信电视-平板', amount: 2000, time: '2026-10-31 10:00' },
];

export const otherOperators = [
  { text: '济南瑞通商贸有限公司', value: '2164701' },
  { text: '青岛智达电器有限公司', value: '2164663' },
  { text: '烟台宏远电器有限公司', value: '22062733' },
];

const fundDistributors: FundDistributor[] = [
  { id: 'fd-1', name: '青岛智达电器', status: 'opened', operatorName: '古洛尼青岛营销中心', accountId: 'acc-b1', prepay: 128640.5, rebate: 0, card: 20000, credit: -6000 },
  { id: 'fd-2', name: '济南瑞通商贸', status: 'overdue', operatorName: '古洛尼青岛营销中心', accountId: 'acc-b2', prepay: 86200, rebate: 3100, card: 0, credit: -3300 },
  { id: 'fd-3', name: '烟台宏远电器', status: 'opened', operatorName: '古洛尼青岛营销中心', accountId: 'acc-b1', prepay: 32800, rebate: 1200, card: 5000, credit: 0 },
  { id: 'fd-4', name: '潍坊锦程商贸', status: 'opened', operatorName: '古洛尼青岛营销中心', accountId: 'acc-b1', prepay: 15600, rebate: 0, card: 0, credit: -1800 },
  { id: 'fd-5', name: '临沂华盛电器', status: 'overdue', operatorName: '古洛尼青岛营销中心', accountId: 'acc-b2', prepay: 4300, rebate: 0, card: 0, credit: -12500 },
  { id: 'fd-6', name: '淄博特丽商贸', status: 'opened', operatorName: '古洛尼青岛营销中心', accountId: 'acc-b1', prepay: 21500, rebate: 800, card: 3000, credit: 0 },
];

export const store = reactive({
  accounts,
  credits,
  creditLogs,
  transactions,
  merchants,
  postings,
  merchantAccounts,
  ledgers,
  fundDistributors,
});

let seq = 100;
export const nextId = (prefix: string) => `${prefix}-${++seq}`;

export const nowText = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${TODAY} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const daysBetween = (from: string, to: string) =>
  Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86400000);

export const formatMoney = (n: number) =>
  `¥${n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
