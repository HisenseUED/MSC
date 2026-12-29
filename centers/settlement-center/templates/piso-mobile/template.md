# 模板：PISO 资金返利在线（移动端 H5）

- **适用场景**：结算中心的移动端页面：资金总览、卡片列表、录入、勾选结算、收银台、结果页等。**移动端目前只适用于结算中心。**
- **来源**：归档 `UX file/MSC-结算中心/piso-mobile-demo/`（v1.0.1，2026-11-12）。依据 PRD + 原型（`*-APP.html`）+ Figma，字段听原型、业务口径听 PRD。
- **指南**：规范、组件、页面模板见 [../../../../mobile/GUIDE.md](../../../../mobile/GUIDE.md)。
- **需求文档**：`docs/requirement.md`。

## 页面清单（hash 路由）

| 页面 | 路由 | 页型（`mobile/references/patterns/`） |
|---|---|---|
| 入口目录 | `#/` | 目录页（按模块平铺） |
| 分销商资金 | `#/fund` | 资金总览页（渐变汇总横幅 + 钱包宫格 + 金刚区 + 分销商卡片） |
| 钱包明细 / 交易流水 | `#/fund/wallet/:accountId/:type`、`#/fund/transactions/:accountId` | 卡片列表页 |
| 铺借额度还款 | `#/repay/:accountId` | 勾选结算页 |
| 收银台 / 扫码 / 还款结果 | `#/cashier/:orderId`、`.../qrcode`、`#/repay-result/:orderId` | 收银台 / 结果页 |
| 铺借额度维护（列表 / 编辑 / 修改记录） | `#/credit`、`#/credit/edit/:id?`、`#/credit/logs/:id` | 卡片列表 / 录入页 / 时间线记录页 |
| 银联商户号管理 | `#/merchant` | 卡片列表页 + 在线签约 |
| 分销商上账 | `#/posting` | 录入页 |
| 账务归属转移 | `#/transfer`、`#/transfer/:merchantId` | 按物料组分配录入页 |
| 分销商现金退款 | `#/refund`、`#/refund/:merchantId` | 按物料组分配录入页 |
| 转款清账记录表 | `#/ledger` | 卡片列表页 + 综合筛选 |

## 可复用

- 公共组件 `src/components/msc/M*.vue`，与 `mobile/templates/project-starter` 一致，用法见 `mobile/references/components/`。
- 数据层分三层：`data/types.ts`（类型 + 状态字典）、`store.ts`（`reactive` 共享状态，跨页操作可见）、`services.ts`（业务动作，开发交付时换成接口）。
- 金额一律 `MAmount`，状态一律颜色 + 文字。

## 不要照抄

- 分销商、钱包类型（预收款 / 返利欠付 / 充值卡 / 铺借应收）、物料组、银联商户号等结算业务字段和 mock 数据。
- 用法 B 时只借页型、骨架和组件。

## 使用方式

- 用法 A：复制 `mobile/templates/project-starter/` → 用本目录 `src/` 覆盖 → 改页面。
- 额外依赖：无。交付 HTML 用 `npm run build:embed`（约 750KB）。
