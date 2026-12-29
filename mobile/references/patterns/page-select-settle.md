# 勾选结算页
**适用**：从多条待处理项中勾选、逐条填写金额，并在同一页选择方式、提交（还款、退款、转移）。
**来源**：原型「分销商铺借额度还款-APP」屏 1（一页完成，不拆步骤）。
**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Repay/index.vue`。
## 结构
```
MPage
├─ MSummaryCard(label="待处理总额", tone=danger)  说明：已选 N / M 条；#extra 小字「勾选后可修改每条金额，最高不超过该条未还金额」
├─ MSection(title="明细", #extra="默认全额，可修改")
│  └─ MCard × N（选中时 inset 1px 主色描边）
│     ├─ #header：van-checkbox（标题「铺借N · 品线 + 品线」14 Medium / 「授信编号 xxx」12 text-3）+ 状态 MTag（「铺借中」用蓝色 info，快到期 warning，已逾期 danger）
│     ├─ MFieldGrid：授信额度 / 未还金额（danger）
│     └─ 「本次还款」行：顶部 1px 分割线，右侧金额输入框（`.van-cell__value` 宽 140、右对齐；fill-1 底、圆角 8、padding 6/12、¥ + 数字右对齐，无编辑图标）；始终可编辑，聚焦 / 输入即自动勾选该条
├─ MSection(title="支付方式", #extra="线下支付须上传还款凭证")：van-radio-group + van-cell-group inset，每项 title 14 Medium + 说明 12 text-3
├─ MSection(title="还款凭证", #extra="仅图片格式", 仅线下)：MCard 内放 MUploader（78×78 上传位 + 注意事项，JPG/PNG/BMP、≤10MB）
└─ #footer（白底容器，包住合计行和按钮）：合计行「已选 N 条 · 本次还款合计」12 text-3 + MAmount md danger；MFooterBar「取消」plain / 「提交还款」primary（未选或有错时 disabled）
```
规则：默认全选、默认全额；单条 `0 < x ≤ 上限`，错误用 `:error-message` 写出上限；合计 `computed` 实时更新。线上 → 跳收银台；线下 → 须有凭证，提交后进结果页。
