> 并入说明：本文件原属 `msc-settlement-prototype` skill（已并入本 skill）。文中「skill / assets/templates/project-starter」等路径对应本目录的 `templates/piso-mobile/`，规范以 `../../mobile/GUIDE.md` 为准；截图在 `../screenshots/`。

# 典型页面（逐页登记）

> 结算中心 18 页。每页登记：角色、路由、命中模板、结构、数据依赖、关键交互。
> 实现均在 `assets/templates/project-starter/src/pages/`，本文件是说明；改页面先读源码。
> 三条主流程串联见 [flows.md](flows.md)。

模板目录见 SKILL.md「页面模板」表。数据层：`@/data/store`（reactive 状态 + `TODAY`/`daysBetween`/`formatMoney`/`nextId`/`nowText`）、`@/data/services`（业务动作）、`@/data/types`（类型 + 状态字典）。

---

## 入口

### 0. 结算中心目录 — `Entry/index.vue` · `#/`
- 模板：无（`van-cell-group` 列表）。角色：—。
- 结构：hero（产品名 + mock 说明）→ 8 个入口 cell（银联商户号 / 铺借额度维护 / 铺借额度还款 / 分销商资金 / 分销商上账 / 现金退款 / 账务归属转移 / 转款清账记录）。
- 交互：点 cell `router.push`；P2 未提供项 `toast`。模拟信天翁 APP 跳转入口。

---

## 分销商视角（P1）

### 1. 分销商资金总览 — `Fund/index.vue` · `#/fund`
- 模板：资金总览页。角色：运营商（看伞下分销商资金）。
- 结构：金刚区 `MQuickEntry`（上账/退款/转移/操作记录）→ 渐变汇总横幅（往来余额总额）→ 钱包宫格 2 列（预收款/返利欠付/充值卡/铺借应收，`MCard` clickable）→「分销商资金明细」`MSection`（`MSearch` 搜名称 + 卡片：名称/营销中心/状态 tag + `MFieldGrid` 四钱包 + 合计 + 明细按钮）。
- 数据：`store.fundDistributors`。交互：宫格/铺借下钻 `#/fund/wallet/:accountId/:type?d=`；明细 `#/fund/transactions/:accountId`。

### 2. 钱包明细金额 — `Fund/WalletDetail.vue` · `#/fund/wallet/:accountId/:type`
- 模板：详情（卡片堆叠）。角色：分销商。
- 结构：头部信息卡（分销商名 + 状态 tag / 营销中心｜右侧「xx金额」`MAmount lg`）→ `MSection`（铺借=「品类额度明细」/ 其它=「物料组明细」）→ 品类卡：名称 + 「查看明细 ›」；铺借用 `MFieldGrid` 额度/已用(红)/可用(绿) + 到期日（临期/逾期红字 + warning 图标），其它用 余额/预占。
- 数据：`store.accounts` 按 `accountId`+`type` 取 wallet；`?d=` 带分销商。交互：查看明细 → 流水页带 `?wallet=`。

### 3. 交易流水 — `Fund/Transactions.vue` · `#/fund/transactions/:accountId`
- 模板：卡片列表页。角色：分销商。
- 结构：`#sticky` `MFilterBar`（交易时间/业务类型/交易类型三下拉）→ 支出/收入汇总 → `van-list` 上拉加载（每页 5）卡片：大类/小类 tag + 金额（收入绿+、支出红-）+ 时间 + `MFieldGrid`（账户/物料组/型号/关联订单号/返利方案/返利类型/流水号）。
- 数据：`store.transactions` 按 accountId 过滤。交互：筛选变更重置分页。

### 4. 铺借额度还款 — `Repay/index.vue` · `#/repay/:accountId`
- 模板：勾选结算页（一页完成）。角色：分销商。
- 结构：渐变横幅（未还总额 + 已选 N/M）→「授信额度明细」可勾选卡片（`van-checkbox` + 铺借i·品线 + 编号 + 状态 tag，`MFieldGrid` 额度/未还(红)，`MAmountInput` 本次还款）→「支付方式」`van-radio-group`（线上/线下）→「还款凭证」`MUploader`（仅线下）→ `#footer` 合计 + 取消/提交。
- 数据：`creditsOfAccount(accountId)` 过滤 `used>0`；`createRepayOrder`。规则：默认全选全额；0 < x ≤ 未还；线下须凭证。交互：线上 → `#/cashier/:orderId`；线下 → `replace #/repay-result/:orderId`。

### 5. 收银台 — `Cashier/index.vue` · `#/cashier/:orderId`
- 模板：收银台（Figma 聚合支付 2537:10951）。角色：分销商。
- 结构：`MSummaryCard`（在线支付 + 金额 + 剩余时间倒计时）→ 订单卡（公司 + 单号）→ 支付明细 `MSection` → 在线支付方式 `MPayMethods`（铺借还款只现金支付）→ `#footer plain`「立即支付」。
- 数据：`repayOrders` 按 orderId；`settleRepayOrder`。交互：扫码 → `#/cashier/:orderId/qrcode`；支付成功 → `settleRepayOrder` → `replace #/repay-result/:orderId`。关闭收银台旧单作废。

### 6. 二维码支付 — `Cashier/QrCode.vue` · `#/cashier/:orderId/qrcode`
- 模板：收银台变体。角色：分销商。结构：伪二维码 + 金额 + 「我已完成支付」（模拟回调 `settleRepayOrder`）。

### 7. 还款结果 — `Repay/Result.vue` · `#/repay-result/:orderId`
- 模板：结果页。角色：分销商。
- 结构：状态图标（线上成功 checked 绿 / 线下 clock 橙）+ 标题 + 金额 xl + 说明 → `MFieldGrid`（还款单号/支付方式/运营商/提交时间/凭证）→ `#footer plain` 返回首页 / 查看资金。
- 数据：`repayOrders` + `store.accounts`。用 `back-to="/fund"` 防返回已提交表单。

---

## 运营商视角 — 授信 / 商户号（P1）

### 8. 铺借额度维护列表 — `Credit/index.vue` · `#/credit`
- 模板：卡片列表页。角色：运营商。
- 结构：`#sticky` `MFilterBar` + `MFilterSearchItem`（客户名称带搜索）→ `MActionRow`（新建 / 导出，导出点击提示）→ 授信卡片（客户/品线/额度/已用/状态 tag）。
- 数据：`store.credits` + `customers` + `currentOperator`。交互：新建 `#/credit/edit`；编辑 `#/credit/edit/:id`；记录 `#/credit/logs/:id`。

### 9. 授信新建/编辑 — `Credit/Edit.vue` · `#/credit/edit/:id?`
- 模板：录入页。角色：运营商。
- 结构：`MSelectField`（客户，编辑不可改）+ `MChipSheet`（适用品线多选）+ 额度输入 + `MDatePicker`（到期日 min=今天+1）→ 关闭开关 → `#footer` 取消/保存。
- 数据：`validateCreditLines`（同客户同品线唯一 + 同品线单运营商）；`PRODUCT_LINES`。规则：到期日 > 今天；关闭有欠款推送信天翁；逾期延长到期日恢复钱包；改动写 `creditLogs`。

### 10. 授信修改记录 — `Credit/Logs.vue` · `#/credit/logs/:id`
- 模板：时间线记录页。角色：运营商。结构：`van-steps` 竖向，每节点 时间/操作人/动作 + 变更前后对比。数据：`store.creditLogs` 按 creditId。

### 11. 银联商户号列表 — `Merchant/index.vue` · `#/merchant`
- 模板：卡片列表页。角色：运营商。
- 结构：`MSearch` + `MFilterBar` → `MActionRow`（T+1/T+0 在线签约，demo 提示）→ `MNoticeBar`（签约说明）→ 商户卡（商户号/名称/状态 tag/结算 T+0或T+1/费率/失败原因）+ 设为收款账号。
- 数据：`store.merchants`；`syncSignStatus`（审核中→签约成功）、`setReceiving`（同商家唯一）。规则：仅签约成功可设收款账号；T+0 二次确认万分之五。

---

## 运营商视角 — P2（入口保留，源码已实现）

### 12. 分销商上账 — `Posting/index.vue` · `#/posting`
- 模板：卡片列表页 + 底部弹窗。角色：运营商。
- 结构：上账记录卡（客户/金额/状态 tag/时间/来源/失败原因）→ `#footer`「上账」→ `MDialog` + `MPickerSheet`（选分销商、填金额，加到预付款钱包）。数据：`store.postings`、`customers`、`POSTING_STATUS`。

### 13. 账务归属转移列表 — `Transfer/index.vue` · `#/transfer`
- 模板：卡片列表页。角色：运营商。结构：商家卡（按销售组织筛选）→「账务归属转移」进录入。数据：`store.merchantAccounts`。

### 14. 账务归属转移录入 — `Transfer/Form.vue` · `#/transfer/:merchantId`
- 模板：按物料组分配录入页。角色：运营商。
- 结构：转移信息（`MChipSheet` 目标运营商多选）→ 每个所选运营商一分组（钱包 tag + 物料组/剩余 + `MAmountInput` 默认=剩余）→ 凭证（非必填）→ `#footer` 协议 + 合计 + 取消/提交。数据：`otherOperators`；`createTransfer`。规则：除铺借外均可转移。

### 15. 现金退款列表 — `Refund/index.vue` · `#/refund`
- 模板：卡片列表页。角色：运营商。结构：商家卡（展示预付款/充值卡余额，返利不退不展示）→「退款」进录入。数据：`store.merchantAccounts`。

### 16. 现金退款录入 — `Refund/Form.vue` · `#/refund/:merchantId`
- 模板：按物料组分配录入页。角色：运营商。
- 结构：商家信息卡 → 待退款明细（钱包 tag + 物料组 + `MAmountInput` 默认=剩余）→ 超 180 天订单凭证 `MUploader` → `#footer` 协议（默认勾选）+ 合计 + 取消/提交。数据：`createRefund`。规则：返利不退；未超 180 天直退（已退），有超 180 天推送运营商（待确认）。

### 17. 转款清账记录 — `Ledger/index.vue` · `#/ledger`
- 模板：卡片列表页 + 综合筛选弹窗。角色：运营商。
- 结构：`MFilterBar`（交易类型/账户类型下拉 + 右侧 `MFilterButton`）→ `MFilterSheet`（销售组织/公司名称/交易类型/资金账户类型/转款运营商）→ 卡片（交易类型 + 状态 tag/金额红/公司+编码/销售组织/物料组/资金账户/转至运营商）。数据：`store.ledgers`、`LEDGER_STATUS`、`LEDGER_TX_TYPE`、`otherOperators`。
