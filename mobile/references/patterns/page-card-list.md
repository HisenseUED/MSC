# 卡片列表页

**适用**：一组同类业务对象的浏览 + 筛选 + 对单条操作（授信、商户号、流水、记录）。移动端不用表格。
**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Credit/index.vue`、`Merchant/index.vue`、`Fund/Transactions.vue`、`Posting/index.vue`、`Ledger/index.vue`（双 tag：交易类型 + 状态，顶部双下拉筛选）。

## 页面结构

```
MPage(title)
├─ #sticky：van-search（可选）+ van-dropdown-menu（≤3 个筛选）
├─ 主操作行（可选）：grid 2 列，主按钮 primary + 次按钮 plain primary；必要提示 12/18 warning 放按钮下
├─ 汇总条（可选，流水类）：白卡，MField 并排「支出 / 收入」，右侧计数
└─ MSection(title, #extra=「共 N 条」或 MLink 动作)
   ├─ MEmpty（无数据，可带引导按钮）
   └─ MCard × N  （数据多时包 van-list 上拉加载）
      ├─ #header：左「主标题 16/22 Medium + 副标题 12/18 text-3」，右状态 MTag light
      ├─ 属性 tag 行：MTag outline（品线、物料组）
      ├─ 关键数值行（可选）：左 label 14 text-2，右 MAmount md
      ├─ MFieldGrid：其余 2–4 个字段
      ├─ 警示（可选）：van-notice-bar danger（失败原因、冻结原因）
      ├─ 元信息（可选）：12/18 text-3 一行（卡号 · 流水号 · 创建时间）
      └─ #actions：MLink（次要在左，主要在右）
```

## 规则

- 筛选状态用 `ref`，列表用 `computed` 过滤；筛选变化时重置分页。
- 卡片头的主标题会长：`ellipsis` 或允许换两行，状态 tag `flex:none` 不被挤压。
- 只有满足条件的卡片才显示 `#actions`（如「设为收款账号」只给签约成功且非收款的）；没有操作就不渲染插槽，避免空分割线。
- 不满足前置条件的动作：按钮照常显示，点击时 toast 说明原因（比 disabled 更易懂）。
- 危险 / 有副作用的动作二次确认（`showConfirmDialog`），文案写清后果。
- 「同步」类动作：MLink 内放 `van-loading size=14` 表示进行中，完成后 toast 结果数量。

## 上拉加载

```vue
<van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" class="list" @load="onLoad">
  <MCard v-for="x in visible" :key="x.id">…</MCard>
</van-list>
<style scoped>.list { display:flex; flex-direction:column; gap: var(--m-block-gap); }</style>
```

## 金额展示约定（PISO 实践）
- 卡片金额统一用 `MAmount`（¥ 前缀，不写「元」），不传 tone。
- 颜色总规则见 components.md「金额颜色规范」：无符号价格红、「+」红、「-」黑、不用绿。流水「+收入」红、「-支出」黑；余额、额度、合计都是红色。
