# 收银台（Figma 聚合支付 section 3295:31252）

**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Cashier/index.vue`、`Cashier/QrCode.vue`。Figma 画板对照见工作区 `design-figma-reference-mobile.md` §6.1。

## 结构（与 Figma 2537:10951 一一对应）

```
MPage(title="结算中心", show-back=false, #right=「关闭」→ 二次确认后离开)
├─ 顶部组（gap 8）
│  ├─ MSummaryCard(label="在线支付", tone=danger)  说明：「支付剩余时间 <danger>00:14:59</danger>」
│  └─ 订单卡：公司图标 16 + 公司名 14 Medium；单号 12 text-3（可换行 break-all）
├─ MSection(title="支付明细 / 还款明细")
│  └─ 白卡 p12 gap16：明细行（14 Medium 名称 + MAmount md）… → van-divider → 右对齐「支付金额 + MAmount lg」
├─ MSection(title="选择支付方式")      ← 有钱包抵扣时才出（返利 / 折让 / 充值卡 / 预付款，行内 MTag outline「订单最高可用X%」+ 18 单选；不可用项折叠为 TextFolding「已隐藏不可使用的支付方式」）
├─ MSection(title="选择在线支付方式")
│  └─ MPayMethods
└─ #footer：MFooterBar variant=plain，「立即支付」primary block
```

## 行为

- 倒计时到 0：按钮禁用 + toast，需重新发起。
- 离开收银台（关闭 / 返回）= 关闭订单，必须二次确认。
- 二维码支付 → 二维码页（Figma 2550:43753）：「扫一扫，向我付款」+ 金额 + 二维码 210 + 刷新提示 + 虚线分隔 + 支持渠道图标。
- 支付中 `showLoadingToast({ forbidClick: true, duration: 0 })`，回调后 `router.replace` 到结果页（不可回退到收银台）。
- 只允许现金支付的场景（如铺借还款）不出现钱包抵扣区块。
