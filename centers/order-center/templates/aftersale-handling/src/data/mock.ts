import { reactive } from 'vue';

export type TagColor = 'green' | 'orange' | 'red' | 'arcoblue' | 'gray' | 'purple' | 'cyan';

// ===== 订单接入异常 =====
export const platformExceptions = reactive([
  {
    id: 'PE-001', stage: '收货信息清洗失败', reason: '收货地址缺少邮编 postal_code', orderNo: '250908SN817209', afterNo: '—',
    channel: 'Shopee', subChannel: 'Shopee SG', country: '新加坡', shop: 'Hisense Official Store',
    orderType: '正向订单', transfer: '未转单', status: '待处理', org: 'HI-SG', sellShop: 'SG-Shopee-01', time: '2026-09-11 10:21:05',
  },
  {
    id: 'PE-002', stage: '商品信息清洗失败', reason: '渠道 SKU 未维护映射关系', orderNo: '250909LZ551203', afterNo: '—',
    channel: 'Lazada', subChannel: 'Lazada SG', country: '新加坡', shop: 'Hisense Mall',
    orderType: '正向订单', transfer: '未转单', status: '补偿中', org: 'HI-SG', sellShop: 'SG-Lazada-01', time: '2026-09-11 11:02:40',
  },
  {
    id: 'PE-003', stage: '转单处理异常', reason: 'SAP 销售订单创建超时', orderNo: '250910SN334019', afterNo: '—',
    channel: 'Shopee', subChannel: 'Shopee SG', country: '新加坡', shop: 'Hisense Official Store',
    orderType: '正向订单', transfer: '转单失败', status: '结果待确认', org: 'HI-SG', sellShop: 'SG-Shopee-01', time: '2026-09-11 13:45:12',
  },
]);

export const exceptionStageOptions = [
  '收货信息清洗失败', '四方关系清洗失败', '客户及销售组织清洗失败', '商品信息清洗失败', '商品价格信息清洗失败',
  '订单商品明细校验失败', '履约配送信息清洗失败', '平台订单识别异常', '清洗流程异常', '转单处理异常',
  '售后主单字段清洗失败', '售后商品行字段清洗失败', '正向订单关联失败', '正向订单商品关联失败', '撤回售后异常',
];

export const exceptionStatusColor: Record<string, TagColor> = {
  待处理: 'orange', 补偿中: 'arcoblue', 结果待确认: 'purple', 已恢复: 'green', 无需处理: 'gray',
};

export const cleanFieldRules = [
  { scope: '售后主单', field: 'return_sn', label: '渠道售后单号', msg: '渠道售后单号不能为空', stage: '售后主单字段清洗失败' },
  { scope: '售后主单', field: 'order_sn', label: '平台订单号', msg: '平台订单号不能为空', stage: '售后主单字段清洗失败' },
  { scope: '售后主单', field: 'return_solution', label: '售后类型', msg: '无法识别售后类型', stage: '售后主单字段清洗失败' },
  { scope: '售后主单', field: 'refund_amount', label: '退款金额', msg: '退款金额必须大于 0', stage: '售后主单字段清洗失败' },
  { scope: '售后主单', field: 'create_time', label: '申请时间', msg: '申请时间格式不正确', stage: '售后主单字段清洗失败' },
  { scope: '售后主单', field: 'reason', label: '售后原因', msg: '售后原因不能为空', stage: '售后主单字段清洗失败' },
  { scope: '售后商品行', field: 'item_id', label: '渠道商品行号', msg: '渠道商品行号不能为空', stage: '售后商品行字段清洗失败' },
  { scope: '售后商品行', field: 'sku', label: '渠道 SKU', msg: '渠道 SKU 不能为空', stage: '售后商品行字段清洗失败' },
  { scope: '售后商品行', field: 'quantity', label: '售后数量', msg: '售后数量必须为正整数', stage: '售后商品行字段清洗失败' },
  { scope: '售后商品行', field: 'refund_line', label: '行退款金额', msg: '行退款金额不能为空', stage: '售后商品行字段清洗失败' },
  { scope: '关联校验', field: 'order_link', label: '正向订单', msg: '未能关联唯一的正向订单', stage: '正向订单关联失败' },
  { scope: '关联校验', field: 'item_link', label: '正向订单商品', msg: '售后商品与正向订单商品明确错配', stage: '正向订单商品关联失败' },
  { scope: '关联校验', field: 'qty_over', label: '可退数量', msg: '售后数量超过原商品行可退数量', stage: '正向订单商品关联失败' },
  { scope: '关联校验', field: 'amt_over', label: '可退金额', msg: '退款金额超过原商品行实付金额', stage: '正向订单商品关联失败' },
  { scope: '撤回', field: 'withdraw', label: '撤回售后', msg: '买家撤回售后申请，撤回原因固定展示', stage: '撤回售后异常' },
];

export const exceptionGoods = [
  { line: '1', name: 'Hisense 55" 4K UHD Smart TV', pid: 'P-90018231', sid: 'M-112', sku: 'HS-TV55-A', model: '55E7K', qty: 1, unit: '台', amount: 799.0, mapping: '已映射' },
  { line: '2', name: 'Hisense Wall Bracket', pid: 'P-90018299', sid: 'M-201', sku: 'HS-BRK-01', model: '—', qty: 1, unit: '个', amount: 29.9, mapping: '未映射' },
];

