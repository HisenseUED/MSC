/**
 * 集成模式 / 集成模式配置 — 演示用 mock 数据与类型
 * ------------------------------------------------------------------
 * 纯前端假数据，仅用于高保真原型演示；交付开发时替换为接口请求。
 */

// ============ 枚举 ============
export const TMS_OPTIONS = ['无', 'LOMS'];
export const WMS_OPTIONS = ['三方WMS', '无/三方WMS', 'LOMS/三方WMS'];
export const TMS_WMS_OPTIONS = ['未对接', '已对接'];
export const WMS_SAP_OPTIONS = ['未对接', '已对接', '无需对接'];

export const SAP_OUTBOUND_OPTIONS = [
  { value: 'MANUAL', label: 'MANUAL - 手动按钮操作，接口触发SAP' },
  { value: 'AUTO', label: 'AUTO - 基于状态自动触发' },
  { value: 'CONFIRM', label: 'Confirm - 查询SAP的PGI状态' },
];
export const SAP_RECEIPT_OPTIONS = [
  { value: 'MANUAL', label: 'MANUAL - 手动按钮操作，接口触发SAP' },
  { value: 'AUTO', label: 'AUTO - 基于状态自动触发' },
  { value: 'NONE', label: 'NONE - 无需过账' },
];
export const SAP_RETURN_OPTIONS = [
  { value: 'MANUAL', label: 'MANUAL - 手动按钮操作，接口触发SAP' },
  { value: 'AUTO', label: 'AUTO - 基于状态自动触发' },
  { value: 'CONFIRM', label: 'Confirm - 查询SAP的PGR状态' },
];

export const COUNTRY_OPTIONS = [
  'CO - 哥伦比亚', 'MX - 墨西哥', 'BR - 巴西', 'ZA - 南非', 'AU - 澳大利亚', 'DE - 德国',
];
export const WAREHOUSE_TYPE_OPTIONS = ['Warehouse', 'Plant', 'Port'];
export const SALES_ORG_OPTIONS = ['8640', '8650', '8720', '8810'];
export const FACTORY_OPTIONS = ['8640', '8650', '8720', '8810'];
export const QUALITY_LEVEL_OPTIONS = ['H', 'M', 'L'];
export const CONFIG_STATUS_OPTIONS = ['待配置', '已配置', '已停用'];
export const MODE_STATUS_OPTIONS = ['已启用', '已停用'];
export const BIZ_TYPE_OPTIONS = ['B2B', 'B2C', 'B2B&B2C'];
export const RETURN_WAREHOUSE_OPTIONS = ['全部', '是', '否'];

// ============ 模式标识彩色 Badge 颜色（取 Pangea 调色板 -6 阶变量名） ============
export const MODE_COLOR: Record<string, string> = {
  A: 'arcoblue',
  B: 'green',
  C: 'orangered',
  D: 'purple',
  E: 'cyan',
  F: 'gold',
  G: 'pinkpurple',
};

// ============ 类型 ============
export interface SapStrategy {
  key: string;
  code: string; // 策略编码
  name: string; // 策略名称
  salesOrg: string; // 销售组织
  locked?: boolean; // 已被引用（弹窗中置灰）
}

export interface LomsInterface {
  key: string;
  seq: number;
  name: string; // 接口名 hx_2001
  desc: string; // 接口描述
  category?: 'tms' | 'result' | 'other';
}

export interface IntegrationMode {
  id: string;
  code: string;
  name: string;
  desc: string;
  deletable: boolean;
  status: 'enabled' | 'disabled';
  tms: string;
  wms: string;
  tmsWms: string;
  wmsSap: string;
  sapOutbound: string;
  sapReceipt: string;
  sapReturn: string;
  strategies: SapStrategy[];
  interfaces: LomsInterface[];
  usedByCount: number;
  creator: string;
  createTime: string;
  modifier: string;
  modifyTime: string;
}

export interface WarehouseRow {
  id: string;
  logicCode: string;
  warehouseName: string;
  physicalCode: string;
  country: string;
  warehouseType: string;
  salesOrg: string;
  factory: string;
  bizType: string;
  returnWarehouse: string;
  qualityLevel: string;
  configStatus: 'pending' | 'configured' | 'disabled';
  modeCode?: string;
  modeName?: string;
  modeStatus?: 'enabled' | 'disabled';
  tms?: string;
  wms?: string;
  tmsWms?: string;
  wmsSap?: string;
  creator: string;
  createTime: string;
  modifier: string;
  modifyTime: string;
}

// ============ mock：集成模式 ============
export const MOCK_MODES: IntegrationMode[] = [
  {
    id: 'm-a', code: 'A', name: 'SAP手工模式', desc: '无任何系统对接，SAP 由人工过账，适用于无信息化仓库的国家/区域。',
    deletable: false, status: 'enabled',
    tms: '无', wms: '无/三方WMS', tmsWms: '未对接', wmsSap: '未对接',
    sapOutbound: 'MANUAL', sapReceipt: 'MANUAL', sapReturn: 'MANUAL',
    strategies: [
      { key: 's1', code: 'ZPGI01', name: '出库过账策略', salesOrg: '8640', locked: true },
    ],
    interfaces: [],
    usedByCount: 12, creator: 'zhangming', createTime: '2025-06-19 20:03:29', modifier: 'zhangming', modifyTime: '2025-06-19 20:03:29',
  },
  {
    id: 'm-b', code: 'B', name: '三方WMS直连SAP模式', desc: '第三方 WMS 已与 SAP 直连，可自行完成过账。',
    deletable: true, status: 'enabled',
    tms: '无', wms: '三方WMS', tmsWms: '未对接', wmsSap: '已对接',
    sapOutbound: 'CONFIRM', sapReceipt: 'AUTO', sapReturn: 'CONFIRM',
    strategies: [
      { key: 's1', code: 'ZPGI01', name: '出库过账策略', salesOrg: '8640', locked: true },
      { key: 's2', code: 'ZPGR02', name: '退货过账策略', salesOrg: '8650', locked: true },
    ],
    interfaces: [
      { key: 'i1', seq: 1, name: 'hx_3001', desc: '发货结果回传接口', category: 'result' },
    ],
    usedByCount: 8, creator: 'lihua', createTime: '2025-05-11 09:12:00', modifier: 'lihua', modifyTime: '2025-06-01 14:20:10',
  },
  {
    id: 'm-c', code: 'C', name: 'LOMS全链路模式', desc: '接入海信自建 TMS(LOMS) 与 WMS(LOMS)，具备全链路系统集成能力。',
    deletable: true, status: 'enabled',
    tms: 'LOMS', wms: 'LOMS/三方WMS', tmsWms: '已对接', wmsSap: '已对接',
    sapOutbound: 'CONFIRM', sapReceipt: 'AUTO', sapReturn: 'CONFIRM',
    strategies: [
      { key: 's1', code: 'ZPGI01', name: '出库过账策略', salesOrg: '8640', locked: true },
    ],
    interfaces: [
      { key: 'i1', seq: 1, name: 'hx_2001', desc: '订单推送接口', category: 'tms' },
      { key: 'i2', seq: 2, name: 'hx_2002', desc: '运单状态回传', category: 'result' },
      { key: 'i3', seq: 3, name: 'hx_3001', desc: '发货结果回传接口', category: 'result' },
    ],
    usedByCount: 25, creator: 'wangfang', createTime: '2025-03-20 10:00:00', modifier: 'zhangming', modifyTime: '2025-06-18 16:45:33',
  },
  {
    id: 'm-d', code: 'D', name: 'LOMS+三方WMS模式', desc: '接入 LOMS TMS，但由第三方 WMS 管理仓库且已与 SAP 直连。',
    deletable: true, status: 'enabled',
    tms: 'LOMS', wms: '三方WMS', tmsWms: '未对接', wmsSap: '已对接',
    sapOutbound: 'CONFIRM', sapReceipt: 'AUTO', sapReturn: 'CONFIRM',
    strategies: [],
    interfaces: [
      { key: 'i1', seq: 1, name: 'hx_2001', desc: '订单推送接口', category: 'tms' },
    ],
    usedByCount: 0, creator: 'wangfang', createTime: '2025-04-02 11:30:00', modifier: 'wangfang', modifyTime: '2025-04-02 11:30:00',
  },
  {
    id: 'm-e', code: 'E', name: 'LOMS+SAP人工模式', desc: '接入 LOMS TMS，但无三方 WMS 或未与 SAP 直连，SAP 由人工过账。',
    deletable: true, status: 'disabled',
    tms: 'LOMS', wms: '无/三方WMS', tmsWms: '未对接', wmsSap: '未对接',
    sapOutbound: 'MANUAL', sapReceipt: 'MANUAL', sapReturn: 'MANUAL',
    strategies: [],
    interfaces: [
      { key: 'i1', seq: 1, name: 'hx_2001', desc: '订单推送接口', category: 'tms' },
    ],
    usedByCount: 3, creator: 'lihua', createTime: '2025-02-15 08:00:00', modifier: 'lihua', modifyTime: '2025-05-20 09:10:00',
  },
];

// ============ mock：SAP 策略库（选择弹窗用） ============
export const MOCK_STRATEGY_POOL: SapStrategy[] = [
  { key: 's1', code: 'ZPGI01', name: '出库过账策略', salesOrg: '8640' },
  { key: 's2', code: 'ZPGR02', name: '退货过账策略', salesOrg: '8650' },
  { key: 's3', code: 'ZPGI03', name: '自动出库策略', salesOrg: '8640' },
  { key: 's4', code: 'ZCON04', name: 'PGI查询策略', salesOrg: '8720' },
  { key: 's5', code: 'ZCON05', name: 'PGR查询策略', salesOrg: '8720' },
  { key: 's6', code: 'ZPOD06', name: '签收回传策略', salesOrg: '8810' },
  { key: 's7', code: 'ZPGI07', name: '出库补偿策略', salesOrg: '8640' },
  { key: 's8', code: 'ZPGR08', name: '退货补偿策略', salesOrg: '8650' },
  { key: 's9', code: 'ZCON09', name: '库存同步策略', salesOrg: '8720' },
  { key: 's10', code: 'ZPOD10', name: 'POD确认策略', salesOrg: '8810' },
  { key: 's11', code: 'ZPGI11', name: '出库拆单策略', salesOrg: '8640' },
  { key: 's12', code: 'ZPGR12', name: '退货拆单策略', salesOrg: '8650' },
];

// ============ mock：LOMS 接口字典（下拉选择用） ============
export const MOCK_INTERFACE_POOL: LomsInterface[] = [
  { key: 'i2001', seq: 0, name: 'hx_2001', desc: '订单推送接口', category: 'tms' },
  { key: 'i2002', seq: 0, name: 'hx_2002', desc: '运单状态回传', category: 'result' },
  { key: 'i2003', seq: 0, name: 'hx_2003', desc: '取消运单接口', category: 'tms' },
  { key: 'i3001', seq: 0, name: 'hx_3001', desc: '发货结果回传接口', category: 'result' },
  { key: 'i3002', seq: 0, name: 'hx_3002', desc: '签收回传接口', category: 'result' },
  { key: 'i4001', seq: 0, name: 'hx_4001', desc: '库存查询接口', category: 'other' },
  { key: 'i4002', seq: 0, name: 'hx_4002', desc: '入库结果回传', category: 'result' },
];

// ============ mock：仓库配置行 ============
const NAMES = ['Teolopark', 'Bogota DC', 'Mexico Central', 'Sao Paulo Hub', 'Cape Town WH', 'Sydney Store', 'Berlin Logistik'];
const CREATORS = ['zhangming', 'lihua', 'wangfang', 'chenjie'];

function buildWarehouses(): WarehouseRow[] {
  const rows: WarehouseRow[] = [];
  const configPlan: Array<{ status: WarehouseRow['configStatus']; mode?: string }> = [
    { status: 'configured', mode: 'C' },
    { status: 'configured', mode: 'A' },
    { status: 'pending' },
    { status: 'configured', mode: 'B' },
    { status: 'disabled', mode: 'E' },
    { status: 'configured', mode: 'C' },
    { status: 'pending' },
    { status: 'configured', mode: 'D' },
    { status: 'configured', mode: 'A' },
    { status: 'pending' },
    { status: 'configured', mode: 'C' },
    { status: 'configured', mode: 'E' },
  ];
  // 让分组视图有意义：多个逻辑仓共享同一物理仓
  const physicalGroups = [
    { name: 'Teolopark', code: 'W54948', country: 'CO - 哥伦比亚' },
    { name: 'Teolopark', code: 'W54948', country: 'CO - 哥伦比亚' },
    { name: 'Mexico Central', code: 'W60012', country: 'MX - 墨西哥' },
    { name: 'Mexico Central', code: 'W60012', country: 'MX - 墨西哥' },
    { name: 'Mexico Central', code: 'W60012', country: 'MX - 墨西哥' },
    { name: 'Sao Paulo Hub', code: 'W71155', country: 'BR - 巴西' },
    { name: 'Sao Paulo Hub', code: 'W71155', country: 'BR - 巴西' },
    { name: 'Cape Town WH', code: 'W80233', country: 'ZA - 南非' },
    { name: 'Sydney Store', code: 'W90876', country: 'AU - 澳大利亚' },
    { name: 'Sydney Store', code: 'W90876', country: 'AU - 澳大利亚' },
    { name: 'Berlin Logistik', code: 'WD1020', country: 'DE - 德国' },
    { name: 'Berlin Logistik', code: 'WD1020', country: 'DE - 德国' },
  ];
  for (let i = 0; i < configPlan.length; i++) {
    const plan = configPlan[i];
    const g = physicalGroups[i];
    const mode = plan.mode ? MOCK_MODES.find((m) => m.code === plan.mode) : undefined;
    const t = `2025-06-${String(10 + (i % 18)).padStart(2, '0')} ${String(8 + (i % 10)).padStart(2, '0')}:03:29`;
    rows.push({
      id: `w-${i + 1}`,
      logicCode: `M${8230 + i}`,
      warehouseName: g.name,
      physicalCode: g.code,
      country: g.country,
      warehouseType: WAREHOUSE_TYPE_OPTIONS[i % 3],
      salesOrg: SALES_ORG_OPTIONS[i % SALES_ORG_OPTIONS.length],
      factory: FACTORY_OPTIONS[i % FACTORY_OPTIONS.length],
      bizType: BIZ_TYPE_OPTIONS[i % BIZ_TYPE_OPTIONS.length],
      returnWarehouse: i % 3 === 0 ? '是' : '否',
      qualityLevel: QUALITY_LEVEL_OPTIONS[i % 3],
      configStatus: plan.status,
      modeCode: mode?.code,
      modeName: mode?.name,
      modeStatus: mode ? (mode.status === 'enabled' ? 'enabled' : 'disabled') : undefined,
      tms: mode?.tms,
      wms: mode?.wms,
      tmsWms: mode?.tmsWms,
      wmsSap: mode?.wmsSap,
      creator: CREATORS[i % CREATORS.length],
      createTime: t,
      modifier: CREATORS[(i + 1) % CREATORS.length],
      modifyTime: t,
    });
  }
  return rows;
}

export const MOCK_WAREHOUSES: WarehouseRow[] = buildWarehouses();

// ============ 展示辅助 ============
export const CONFIG_STATUS_META: Record<WarehouseRow['configStatus'], { label: string; badge: 'success' | 'warning' | 'normal' | 'danger' | 'processing' }> = {
  pending: { label: '待配置', badge: 'warning' },
  configured: { label: '已配置', badge: 'success' },
  disabled: { label: '已停用', badge: 'danger' },
};

export const SAP_LABEL: Record<string, string> = {
  MANUAL: 'MANUAL', AUTO: 'AUTO', CONFIRM: 'Confirm', NONE: 'NONE',
};

// 仅已启用模式（配置弹窗可选）
export function enabledModes(): IntegrationMode[] {
  return MOCK_MODES.filter((m) => m.status === 'enabled');
}
