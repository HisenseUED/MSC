# 模板：样机管理中心（全量）

- **适用场景**：任何带"强筛选看板 + 任务列表 + 新建抽屉/整页 + 审批"的运营管理类系统。
- **来源**：归档 `UX file/MSC-样机管理中心/`（v1.4，2026-12-09）。变更记录见该目录 CHANGELOG.md。

## 页面清单

| 页面 | 目录 | 页型 |
|---|---|---|
| 样机数量看板 | `pages/SampleQuantityBoard` | 看板（指标卡 + 图表 + 表） |
| 样机任务类型异常超时看板 | `pages/OvertimeBoard` | 看板 |
| 样机异常订单看板 | `pages/AbnormalOrderBoard` | 看板 |
| 样机在途明细看板 | `pages/InTransitBoard` | 看板 |
| 样机盘点差异看板 / 分析表 / 报表 | `pages/DiffDashboardBoard`、`DiffAnalysisTable`、`DiffReport` | 看板 + 分析表 |
| SAP 及样机系统库存差异看板 / 表 | `pages/SapSysDiffBoard`、`SapSysDiffTable` | 看板 + 表 |
| 自有渠道新品认购 | `pages/SubscribeTask` | 看板 + 任务列表 + 新建/编辑抽屉（发布范围筛选默认一行+展开、新品信息卡片默认收起摘要、吊牌认购弹窗实时预览、认购门店信息表+搜索、导入结果） |
| 上样进度统计 | `pages/SampleStat` | 指标卡 + 四个页签 + 下钻弹窗 |
| 自有渠道样机盘点 | `pages/InventoryTask` | 看板 + 任务列表 + 新建任务整页（盘点方式 / 样机类型、型号范围穿梭框 + 导入型号、盘点范围 + 导入门店） |
| 样机额度申请 | `pages/QuotaApply` | 列表 + 新建/编辑/查看整页 + 审批详情页（7 节点步骤条） |
| 认购任务审批 | `pages/SubscribeApprove` | 独立审批页（审批详情页模板，中间内容：基本信息 / 认购门店 / 认购产品 + 查看图片预览） |
| 转销售审批 | `pages/SaleTransferApprove` | 独立审批页（中间内容：单号录入 / 基本信息 / 物料明细 / 图片凭证与发票附件上传） |

> 具体路由见 `src/router/index.ts`。

## 可复用

- 看板外框：`components/PageCard.vue`、`BoardShell.vue`、`FilterGrid.vue`、`KpiCards.vue`。
- 状态 tag 工具 `utils/statusTag.ts`；导出 `utils/export.ts`；下钻弹窗 `pages/SampleStat/DrillModal.vue`。
- 审批详情：节点级字段权限、逐级带入核定金额、通过/转办/沟通/驳回/加签、传阅、快速审批。
- 独立审批页外壳：`components/ApprovalShell.vue`（页头 + 步骤条 + 快速审批 + 流程处理区，固定不变）+ `ApprovalSection.vue`（中间内容分区）+ `data/approval.ts`（单节点流转 mock）。新审批页只写中间内容。
- 导入弹窗 + 导入结果：`pages/SubscribeTask/ImportModal.vue`（上传 → 结果态；成功只显示图标和标题，失败顶部 `pg-modal-alert` 提示 + 三格统计 + 底部「重新上传 / 下载失败数据 / 完成」；文件名含「失败 / fail / error」模拟失败）。
- 新建抽屉：新品信息卡片默认收起（摘要 6 项，空值 `--`），主要按钮「填写新品信息」展开；右侧吊牌认购弹窗预览 `components/PromoPreviewCard.vue`；产品图片用 `a-upload` 图片卡 + 「恢复默认」。
- 列表单元格统一省略：`utils/table.ts` 的 `withEllipsis(columns)`，超出一行「…」+ 悬浮气泡，操作列 / 固定列 / 进度列除外。

## 不要照抄

- 样机、门店、营销中心、办事处、网格经理等业务字段；`data/` 与各页 `data.json`（mock 数据）。`DiffReport`、`SapSysDiffTable` 的 `data.json` 已精简为 20 行样例，仅保证页面能跑，不代表真实数据量。
- 已知遗留：`check-tokens` 对 `BoardShell` 有 4 处历史违规（900 宽弹窗、3 处写死圆角），沿用时需修。
- `PromoPreviewCard.vue` 是认购弹窗（移动端营销效果图）的原样还原，配色写死并带 `check-tokens: ignore-file` 豁免标记；只在需要同一张效果图时沿用，不要把这种写法用到普通页面。
- `components/ProductPreviewCard.vue`（门店端商品详情预览）目前只在列表「新品查看」弹窗里用。

## 使用方式

- 用法 A：复制脚手架 → 覆盖 `src/` → **额外安装 `@visactor/vchart`** → 删除不需要的页面与菜单。
- 用法 B：只读页型与组件，不拷贝 `data.json`。
- 嵌入式单文件构建时，图表会让产物增大约 2MB 量级（见 `references/overview/deployment.md`）。
