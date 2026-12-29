# 资金总览页
**适用**：运营商查看伞下分销商的往来资金总览，并作为钱包明细、交易流水、资金操作的入口。
**来源**：原型「分销商资金-APP」屏 1。
**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Fund/index.vue`（数据 `store.fundDistributors`）。
## 页面结构
```
MPage(title="分销商资金")（导航栏右侧不放「操作」按钮）
├─ MQuickEntry 快捷入口（业务稿 5369:9440 金刚区）：分销商上账 / 资金退款 / 资金转移 / 操作记录
├─ 汇总横幅：白字，圆角 12，padding 14/16/12，渐变 linear-gradient(120deg, primary, #0BC5B0)
│   ├─ 「分销商往来余额总金额」12 / 92% 不透明
│   ├─ 金额 26/36 Bold，¥ + 两位小数，tabular-nums
│   └─ 「数据截至 xx · 口径来自结算中心钱包服务」11/16 / 85%
├─ 钱包宫格（与横幅间距 12）：2 列 gap 8；每格 MCard 白卡（无选中态、无色点）
│   ├─ #header：钱包名 12 text-2（左）+ 右上「查看明细 ›」（融合稿 20401:70609「查看维度数据」样式：12 Medium text-3 + 12 箭头 arrow-right-12.svg）
│   └─ MAmount xl，页面内缩到整数 24/32、¥ 与小数 16（无符号红、负数黑，见金额颜色规范）；整张卡可点
├─ MSection(title="分销商资金明细", #extra="共 N 条")
│   ├─ MSearch「搜索分销商名称」（白色胶囊 36 高，按名称包含实时过滤；无结果 MEmpty）
│   └─ MCard × N
│       ├─ #header：名称 16/22 Medium（单行省略）+ 所属营销中心 12 text-3（间距 4）；右侧状态 MTag（已开通 success / 已逾期 danger）
│       ├─ MFieldGrid 2 列：预收款 / 返利欠付 / 充值卡 / 铺借应收（MField + MAmount sm；铺借应收：12 箭头放在**「铺借应收」文字右侧**（MField `#label` 插槽放按钮），金额右侧不加箭头；点文字 → 钱包明细）。四项金额都按规范：无符号红、负数黑
│       └─ #actions（无分割线）：左「合计 + MAmount lg」，右卡片按钮「明细」线框绿 32（plain primary small）→ 交易流水
```
## 钱包明细金额页（屏 2，`Fund/WalletDetail.vue`，`/fund/wallet/:accountId/:type?d=分销商id`）
```
MPage(title="{钱包名} · 明细金额")
├─ MCard 头部信息：左「分销商名 16 Medium + 状态 MTag」/ 营销中心 12 text-3；右「{钱包名}金额」12 text-3 + MAmount lg（负数黑）
└─ MSection(title="铺借品类额度明细"｜非铺借「物料组明细」)（无 #extra 说明）
    └─ MCard × N：#header 品类名 16 Medium + 右上「查看明细 ›」（同钱包卡样式）→ 交易流水；MFieldGrid 额度 / 已用（负数黑）/ 可用（红，不用绿）；非铺借钱包为 余额 / 预占金额（均红色，预占金额不用灰色 muted）；卡片底部到期日 12 text-3，≤5 天「还剩N天」/ 已逾期时前置 12 alert 图标（van-icon warning）+ danger 红字
```
## 规则
- 总额 = 全部分销商四类钱包之和（铺借应收为负数，计入抵减），口径写明来源。
- 钱包按固定顺序：预收款 → 返利欠付 → 充值卡 → 铺借应收。
- 不加操作提示文案、不加分页信息行；卡片一律用 MCard / MFieldGrid / MAmount，不自写卡片样式。
- 宫格点击进入「明细金额」页；卡片「铺借应收」进入该分销商铺借明细；「明细」进入交易流水。
- 资金操作（上账、退款、转移、操作记录）放页面顶部快捷入口，不再用导航栏「操作」+ 弹出面板；未开放的 toast 提示。
- 搜索只过滤分销商列表，汇总横幅与钱包宫格仍按全部分销商。
