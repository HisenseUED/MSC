/**
 * 零售订单详情 mock：数据取自《平台订单原型》detail_retail.html 的三个零售样例。
 * 金额口径：平台接入单（系统接入）保存不含税值；人工创建单沿用含税口径；详情页直接展示已保存金额，不重算。
 */
export interface RetailLine {
  entryId: string;
  model: string;
  bundleCode: string;
  sku: string;
  name: string;
  qty: number;
  originalPrice?: number;
  salesUnitPrice: string;
  invoiceUnitPrice?: string;
  sellerDiscount?: number;
  platformDiscount?: number;
  govRebate?: number;
  rowPaidAmount?: number;
  bookingAmount?: number;
  sapCalculation?: string;
  serviceMethod: string;
  installMethod: string;
  productType: string;
  pieceUnit: string;
  subsidyEligible: string;
  mscStatus?: string;
}
export interface RetailOrder {
  no: string;
  orderSource: '人工创建' | '系统接入';
  amountTaxBasis: '含税' | '不含税';
  channelLabel: string;
  created: string;
  to: string;
  soldTo: string;
  currency: string;
  orderTotal?: number;
  shippingFee?: number;
  sellerShippingDiscount?: number;
  platformShippingDiscount?: number;
  retailStatus: string;
  buyer: { name: string; phone: string; addr: string; city: string; state: string; zip: string };
  lines: RetailLine[];
  timeline: { t: string; x: string }[];
}
export const RETAIL_STATUS_COLOR: Record<string, 'success' | 'processing' | 'warning' | 'danger' | 'normal'> = {
  未付款: 'warning',
  已付款: 'processing',
  履约中: 'processing',
  取消中: 'warning',
  已取消: 'normal',
  已完成: 'success',
};
export const retailOrders: RetailOrder[] = [
  {
    no: 'RETAILSG20261027001',
    orderSource: '人工创建',
    amountTaxBasis: '含税',
    channelLabel: 'Hisense Singapore 零售店',
    created: '2026-10-27 10:20',
    to: '2026-10-30',
    soldTo: 'CUS-RETAIL-SG-001',
    currency: 'SGD',
    retailStatus: '已付款',
    buyer: { name: 'Tan Ah Beng', phone: '+65 8123 4567', addr: '51 Bishan Street 13 #08-01', city: 'Singapore', state: 'Singapore', zip: '570051' },
    lines: [
      {
        entryId: '10', model: 'HS-55A6G', bundleCode: '--', sku: 'HS-55A6G', name: 'Hisense 55" 4K UHD Smart TV', qty: 1,
        salesUnitPrice: '询价带出', invoiceUnitPrice: '400.00', serviceMethod: '送装一体', installMethod: '固定支架', productType: '普通商品', pieceUnit: '件', subsidyEligible: '否',
      },
    ],
    timeline: [{ t: '2026-10-27 10:20', x: '零售订单创建完成' }],
  },
  {
    no: 'RETAILSHOPEESG20261104001',
    orderSource: '系统接入',
    amountTaxBasis: '不含税',
    channelLabel: 'Shopee SG',
    created: '2026-11-04 10:15',
    to: '2026-11-08',
    soldTo: 'CUS-SHOPEE-SG-004',
    currency: 'SGD',
    orderTotal: 950,
    shippingFee: 10,
    sellerShippingDiscount: 2,
    platformShippingDiscount: 0.5,
    retailStatus: '履约中',
    buyer: { name: 'Lim Jia Hui', phone: '+65 8666 1213', addr: 'Blk 18 Tampines Avenue 1 #06-21', city: 'Singapore', state: 'Singapore', zip: '529757' },
    lines: [
      {
        entryId: 'ING-10001', model: 'HS-55A6G', bundleCode: '--', sku: 'HS-55A6G', name: 'Hisense 55" 4K UHD Smart TV', qty: 1,
        originalPrice: 1090, salesUnitPrice: '1000.00', sellerDiscount: 100, platformDiscount: 50, govRebate: 0, bookingAmount: 950,
        serviceMethod: '送装一体', installMethod: '固定支架', productType: '普通商品', pieceUnit: '件', subsidyEligible: '否', mscStatus: '履约中',
      },
    ],
    timeline: [{ t: '2026-11-04 10:15', x: '平台订单接入并完成商品金额不含税清洗，订单头和商品行金额均已保存为不含税' }],
  },
  {
    no: 'RETAILSHOPEESG20261108001',
    orderSource: '系统接入',
    amountTaxBasis: '不含税',
    channelLabel: 'Shopee SG',
    created: '2026-11-08 09:30',
    to: '2026-11-12',
    soldTo: 'CUS-SHOPEE-SG-005',
    currency: 'SGD',
    orderTotal: 400,
    retailStatus: '已付款',
    buyer: { name: 'Tan Ah Beng', phone: '+65 8123 4567', addr: '51 Bishan Street 13 #08-01', city: 'Singapore', state: 'Singapore', zip: '570051' },
    lines: [
      {
        entryId: 'G-01', model: 'HS-55A6G-GIFT', bundleCode: '--', sku: 'HS-55A6G-GIFT', name: '55英寸电视赠品', qty: 1,
        salesUnitPrice: '0.00', rowPaidAmount: 100, bookingAmount: 100, sapCalculation: '0.00 + 100.00 = 100.00',
        serviceMethod: '送装一体', installMethod: '固定支架', productType: '赠品', pieceUnit: '件', subsidyEligible: '否',
      },
      {
        entryId: 'M-01', model: 'HS-55A6G', bundleCode: '--', sku: 'HS-55A6G', name: 'Hisense 55英寸电视', qty: 1,
        originalPrice: 400, salesUnitPrice: '400.00', rowPaidAmount: 300, bookingAmount: 300, sapCalculation: '400.00 − 100.00 = 300.00',
        serviceMethod: '送装一体', installMethod: '固定支架', productType: '普通商品', pieceUnit: '件', subsidyEligible: '否',
      },
    ],
    timeline: [{ t: '2026-11-08 09:30', x: '赠品审批完成：主商品 SAP 行实付金额 400.00−100.00=300.00；赠品 SAP 行实付金额 0.00+100.00=100.00' }],
  },
];
export const DEFAULT_RETAIL_NO = retailOrders[0].no;
const n = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const money = (v: number) => v.toFixed(2);
/** 单行金额（与原型 retailLineAmounts 一致） */
export function lineAmounts(l: RetailLine) {
  const sellerTotal = n(l.sellerDiscount);
  const platformTotal = n(l.platformDiscount);
  const government = l.subsidyEligible === '否' ? 0 : n(l.govRebate);
  const booking = l.rowPaidAmount != null ? n(l.rowPaidAmount) : l.bookingAmount != null ? n(l.bookingAmount) : n(l.invoiceUnitPrice) * n(l.qty);
  return { sellerTotal, platformTotal, government, booking };
}
/** 订单级金额统计 */
export function summaryOf(o: RetailOrder) {
  const rows = o.lines.map(lineAmounts);
  const sum = (k: 'sellerTotal' | 'platformTotal' | 'government') => rows.reduce((s, r) => s + r[k], 0);
  const sellerTotal = sum('sellerTotal');
  const platformTotal = sum('platformTotal');
  const government = sum('government');
  return {
    orderTotal: o.orderTotal ?? rows.reduce((s, r) => s + r.booking, 0),
    discountTotal: sellerTotal + platformTotal + government,
    sellerDiscount: sellerTotal,
    sellerVoucher: 0,
    sellerBonus: 0,
    sellerTotal,
    platformDiscount: platformTotal,
    platformVoucher: 0,
    platformCoins: 0,
    platformBonus: 0,
    platformTotal,
    government,
    shipping: n(o.shippingFee),
    sellerShipping: n(o.sellerShippingDiscount),
    platformShipping: n(o.platformShippingDiscount),
  };
}
