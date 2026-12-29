> 并入说明：本文件原属 `msc-settlement-prototype` skill（已并入本 skill）。文中「skill / assets/templates/project-starter」等路径对应本目录的 `templates/piso-mobile/`，规范以 `../../mobile/GUIDE.md` 为准；截图在 `../screenshots/`。

# 三条主流程（跨页串联）

> 结算中心的核心价值在跨页状态联动：数据层是 `reactive` 共享状态，一处操作多页可见。
> 质量门禁 G4 至少跑通这三条。页面说明见 [pages.md](pages.md)。

## 流程 1：分销商还款全链路

`#/fund` → 分销商资金总览  
→ 点某分销商「铺借应收」或明细 → `#/fund/wallet/:accountId/credit` 看铺借品类额度（额度/已用/可用/到期日）  
→ `#/repay/:accountId` 铺借额度还款：勾选额度、改本次还款金额  
→ 选支付方式：
- **线上** → `#/cashier/:orderId` 收银台 → 选支付方式 → 立即支付（或扫码 `#/cashier/:orderId/qrcode`）→ `settleRepayOrder` → `#/repay-result/:orderId`
- **线下** → 上传凭证 → 直接 `#/repay-result/:orderId`（状态「待运营商确认」）

**联动校验**：线上支付成功后回 `#/fund`，验证：
- 该分销商铺借欠款减少 / 清零；
- 交易流水新增「铺借还款-充值」记录；
- 若铺借原为「待还款」且欠款清零 → 铺借钱包恢复「启用」，其余钱包恢复，额度有效期顺延（C2 公式待产品确认）。

动作：`creditsOfAccount` / `createRepayOrder` / `settleRepayOrder`（`@/data/services`）。

## 流程 2：运营商授信维护

`#/credit` 铺借额度维护列表（客户名称筛选）  
→ 新建 `#/credit/edit` / 编辑 `#/credit/edit/:id`：选客户（编辑不可改）、选适用品线、填额度、选到期日  
→ 保存：`validateCreditLines` 校验（同客户同品线唯一；同品线只能一个运营商维护；到期日 > 今天）  
→ `#/credit/logs/:id` 修改记录看时间线（新建/编辑/关闭/还款/到期 的变更前后）

**联动校验**：
- 保存后列表出现 / 更新该授信；
- 修改记录新增一条变更；
- 关闭仍有欠款的额度 → 二次确认 + 提示推送信天翁；
- 给逾期（待还款）客户延长到期日 → 钱包恢复启用。

动作：`validateCreditLines`（`@/data/services`）；日志写 `store.creditLogs`。

## 流程 3：银联商户号签约

`#/merchant` 银联商户号列表  
→ 同步签约状态：`syncSignStatus`（「审核中」→「签约成功」，自动生成商户号）  
→ 设为收款账号：`setReceiving`（仅签约成功可设，同一商家唯一收款账号）  
→ 在线签约入口（T+1 / T+0）：demo 点击提示（真实环境内嵌银联商务页，C3）

**联动校验**：
- 同步后审核中商户变为签约成功并得到商户号；
- 设收款账号后其它商户的 `isReceiving` 被清除；
- 签约成功后（PRD）开通预付款 / 充值卡 / 现金钱包。

动作：`syncSignStatus` / `setReceiving`（`@/data/services`）。

## 验证脚本约定

用 headless Chrome（Node 22+ 内置 WebSocket 直连 CDP）按 overview/quality-gates.md 的方法逐步点击断言；输入框赋值后 `dispatchEvent(new Event('input'))` 才触发 v-model；收集 console error 与未捕获异常。三宽度截图并排归档到工程 `docs/figma-fidelity/` 与本 skill `assets/screenshots/`。
