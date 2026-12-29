# MSC 移动端 H5 指南（并入 pangea-msc-vue）

> 本文件由原 `pangea-msc-mobile` skill 合并而来，**不是独立 skill**，入口是上级目录的 `SKILL.md`。**目前移动端只用于结算中心**；其他中心选手机端时，说明暂不支持，不要硬套。

MSC 产品线移动端 H5 的前端规范与脚手架。本目录自包含：技术栈、脚手架、token、组件、模板、质量门禁。移动端用 Vant 4 + `--m-*` token，PC 端用 Arco + Pangea 主题，两套组件库与骨架完全不同，**不要混用**。

> 首个落地项目：PISO 资金返利在线 · P1。组件与模板均从该项目中实测提炼；该项目的页面源码见 [centers/settlement-center/templates/piso-mobile/](../centers/settlement-center/templates/piso-mobile/template.md)。

## 🚦 最高优先级：两阶段强制门

> 进入本指南前，已在上级 `SKILL.md` 的「第 0 步」完成中心 / 模板 / 端形态的开场提问。

| 阶段 | 做 | 禁止 |
|---|---|---|
| **阶段一（本轮）** | 有限轮澄清（最多 1–2 轮，一次性打包问）→ 输出**界面架构需求文档**（模板见 [requirement-intake.md](references/overview/requirement-intake.md)）→ 请用户确认 → **结束本轮** | 复制脚手架、`npm install`、起 dev server、写任何 `.vue` / 路由 |
| **阶段二（确认后下一轮）** | 按文档逐页生成 → `npm run typecheck` → 三宽度截图自检 → 交付预览地址 | 偏离已确认文档（要改先说明） |

「已确认」= 用户**看到文档后**的明确肯定（确认 / 可以 / 开始吧）。可跳过本门：已确认文档下的增量页、纯样式文案微调、用户显式说「不用出文档」。

## 定位与边界

- **适用**：MSC 产品线移动端 H5，嵌入 APP webview；PM 高保真 demo（mock 数据）或开发交付（对接既有接口）。
- **纯前端**：不写后端。数据放 `src/data/`（mock store + services），开发交付时把 services 换成接口调用，页面不动。
- **视觉事实源**：通用组件（按钮 / 轻提示 / 对话框 / 遮罩）以**信天翁营销领域移动端规范**（fileKey `AhOuZSKobKwRsFV09qdMDv`）为准；业务页面以 MSC 移动端 Figma（fileKey `S8QYNfrcCBwMcjiuhUlJZT`）为准。工作区若有 `.kiro/steering/design-figma-reference-mobile.md`，以它的 Node ID 表和 token 为准。
- **原型 vs PRD vs Figma 冲突**：视觉听 Figma，流程字段听原型，**业务口径（名词、规则）听 PRD**；冲突点写进需求文档「待确认」。

## 技术栈铁律

| 项 | 取值 | 说明 |
|---|---|---|
| 框架 | Vue 3 `<script setup lang="ts">` + Vite + Vue Router（**hash 模式**） | hash 免服务端 fallback，适合 webview / 静态托管 |
| UI 库 | **Vant 4**，`app.use(Vant)` 全量注册 | demo 体积不敏感；开发交付可改按需引入，组件用法不变 |
| 尺寸 | **直接写 px** | 不引 postcss-px-to-viewport / rem |
| 样式 | 原生 CSS + scoped；颜色 / 字号 / 间距只用 `--m-*` 变量 | 不引 Tailwind / Less |
| 图标 | **Arco 图标库**（`@arco-design/web-vue` 的 icon，按需引入）+ 设计稿里的 Figma 导出 SVG（`src/assets/icons/`）。两者之外不引其它图标库 | 新代码不用 `van-icon` |
| 起步 | **复制本目录 `templates/project-starter/`** → `npm install` | 已实测 install / typecheck / build 通过 |

## 🎨 设计 Token（摘要，完整见 [tokens.md](references/theme/tokens.md)）

| 用途 | 变量 | 值 |
|---|---|---|
| 主色 | `--m-primary` | `#22BBB3`（primary-5，**移动端有意取 5 档**） |
| 价格（无符号 / 带「+」）、错误 | `--m-danger` | `#FF3333`（Figma 场景红）；带「-」的价格用 `--m-text-1` 黑；金额不用绿 / 品牌色 |
| 文字 1/2/3/4 | `--m-text-1..4` | `#1D2129` / `#4E5969` / `#86909C` / `#C9CDD4` |
| 页面底 / 卡片内分组底 | `--m-bg-page` / `--m-fill-1` | `#F2F3F5` / `#F7F8FA` |
| 分割线 | `--m-border` | `#E5E6EB` |
| 字号档 | 10/14 · 12/18 · 14/20 · 16/22 · 18/26 | PingFang SC，Regular 400 / Medium 500 |
| 间距 | 页边距 **12** · 区块间 20 · 区块内 8 · 卡片内边距 12 | Figma body 2537:10953 |
| 圆角 | 卡片 **12** · tag / 输入 4 · **按钮胶囊** · 轻提示 12 · 对话框 16 | |
| 浮层 | 遮罩 `rgba(0,0,0,.65)` · 轻提示底 `rgba(29,33,41,.7)` · 对话框宽 303 | 信天翁规范 |
| 高度 | 导航栏 44 · 按钮 44 · 触控区 ≥ 44 | |

token 在 `src/styles/tokens.css` 一处定义，并**映射到 Vant 的 `--van-*` 变量**；必须在 `vant/lib/index.css` **之后**引入。

## 页面骨架（见 [layout.md](references/overview/layout.md)）

```
MobileShell（100dvh，手机铺满 / 桌面 375 居中，transform 让弹层相对外壳定位）
└─ MPage
   │  ├─ MStatusBar  44 白底，时间 + 信号/Wi-Fi/电池（默认绘制；真机用系统状态栏时 draw-status-bar=false → safe-area 占位）
│  └─ MNavBar     44，返回 28 图标，标题 18/26 Medium，#right 插槽
   ├─ #sticky        吸顶筛选（van-search / van-dropdown-menu），不随内容滚动
   ├─ main           唯一滚动区，padding 8，子区块 gap 20
   └─ #footer        MFooterBar（底部操作，+ safe-area-bottom）
```

## 组件选型决策（先用 M* 公共组件，没有才用 Vant 原生）

| 场景 | 用 | 不要用 |
|---|---|---|
| 页面外框 | `MPage` + `MNavBar` | `van-nav-bar`（高度 / 标题档位与 Figma 不符） |
| 金额 | `MAmount`（sm/md/lg/xl 四档，¥ 前缀不写「元」；颜色内置「金额颜色规范」：无符号红、「+」红、「-」黑、不用绿，页面不传 tone） | 手拼 `¥` + toFixed、给金额配绿色 / 品牌色 |
| 卡片内金额编辑 | `MAmountInput`（宽 140，右对齐，默认 toFixed(2)） | 带编辑 icon 的 van-field |
| 状态 | `MTag variant="light"`（颜色 + 文字双通道） | 纯色点、只变色不写字 |
| 规则 / 属性标签 | `MTag variant="outline"`（Figma 0.5 描边 10/14） | `van-tag`（尺寸不符） |
| 白卡 + 标题行 + 底部操作 | `MCard`（`#header` / `#actions`）；卡内按钮 small 32、间距 8，主要 `plain type="primary"`（线框绿）、次要 `plain class="m-btn-gray"`（线框灰） | 自写 div 卡片 |
| 卡片内键值 | `MFieldGrid` + `MField`（默认 2 列，短值才 3 列） | `van-cell` 堆叠 |
| 页头汇总 | `MSummaryCard` | |
| 区块标题 | `MSection`（`#extra` 放计数 / 说明 / 文字按钮） | |
| 底部按钮 | `MFooterBar`（`bar` 白底 / `plain` 透明，`#summary` 放合计；按钮自动 44 高胶囊） | `position:fixed` 自写 |
| 按钮 | `van-button`：主 `type="primary"`、次 `type="primary" plain`、浅色 `class="m-btn-light"`；尺寸 large 44 / 默认 40 / `m-btn-36` / small 32 / mini 28，全部胶囊 | 灰色默认按钮当「取消」；渐变营销按钮 |
| 录入页表单项 | `van-field`（横排 48 高，值右对齐；竖排加 `class="m-field--stacked"`；单位后缀 `#extra` + `.m-field__unit`），规范见 components.md「表单项」 | 自写行布局、label 左对齐值左对齐的老样式 |
| 单选下拉 | `MSelectField`（底部弹层 picker） | `<select>`、PC 式下拉 |
| 单选（滚轮） | `MPickerSheet`（可带搜索，客户名称等长列表） | |
| 多选 / 胶囊选择 | `MChipSheet`（`cols` 1/2/3） | `van-checkbox-group` 平铺 |
| 日期 | `MDatePicker`（年月日滚轮，`min-date` 控范围） | 原生 date input、裸 `van-date-picker` |
| 列表筛选 | `#sticky` 里放 `MSearch` + `MFilterBar`；维度 ≥ 3 时 `MFilterBar align="start"` + `#action` 的 `MFilterButton` → `MFilterSheet` 综合筛选 | 页面内筛选卡片、导航栏右上角单独放「筛选」 |
| 搜索框 | `MSearch`（`#prefix` 地区下拉 / `#suffix` 按钮·链接·扫码） | `van-search`（样式不符规范） |
| 筛选栏 | `MFilterBar` 包 `van-dropdown-item`（已选值 `title-class="is-selected"` 主色）；选项多带搜索用 `MFilterSearchItem` | 自写下拉 |
| 上传凭证 | `MUploader` | 裸 `van-uploader` |
| 顶部快捷入口（金刚区） | `MQuickEntry`（Arco 图标） | 自绘 icon |
| 页面顶部入口按钮（签约/新建/导入） | `MActionRow`（浅色块+箭头，可带 hint） | 整行大按钮 / `van-button` 并排 |
| 模块标题 + 右侧操作 | `MSection`（`action-text` / `#extra`） | 自写 h2 |
| 页内提示 / 失败原因 / 冻结提示 | `MNoticeBar`（`type` `icon` `wrap` `round`） | `van-notice-bar` |
| 长列表 | `van-list` 上拉加载 | 页码分页器 |
| 在线支付方式 | `MPayMethods` | |
| 确认 / 危险操作 | `confirm({ title, message, danger })`（`@/utils/feedback`，返回 boolean） | 直接调 vant `showConfirmDialog`、`window.confirm` |
| 富内容对话框 | `MDialog`（状态图标、提示框、链接、列表、协议） | 自写弹窗 |
| 轻提示 | `toast(msg)` / `toast.success` / `.warning` / `.fail` / `.info` / `.loading` + `.close` | 直接调 vant `showToast` |
| 卡片内警示 | `van-notice-bar` + danger 色（`wrapable :scrollable="false"`） | toast（会消失） |
| 空状态 | `MEmpty`（可放引导按钮） | |
| 文字按钮 | `MLink`（主色 14/20，`danger` / `disabled`） | `van-button type=default` |

组件 props / 插槽详见 [components.md](references/components/components.md)；按钮、轻提示、对话框、遮罩的完整规范见 [feedback-and-buttons.md](references/components/feedback-and-buttons.md)。**新组件**：先查 Figma 是否有对应节点 → 有则按节点实现并在参考文档登记 Node ID；无则用 Vant + token 组装，放 `src/components/msc/M*.vue`，补进 components.md。

## 页面模板（见 [patterns/](references/patterns/)）

| 模板 | 适用 | 实例 |
|---|---|---|
| [卡片列表页](references/patterns/page-card-list.md) | 吸顶筛选 + 主操作按钮 + 卡片列表 + 上拉加载 | 铺借额度、银联商户号、交易流水 |
| [资金总览页](references/patterns/page-overview.md) | 渐变汇总横幅 + 钱包宫格 + 分销商资金卡片 + 顶部四宫格操作面板 | 分销商资金 |
| [录入页](references/patterns/page-form.md) | `van-cell-group inset` 分组表单 + 底部取消 / 保存 | 授信新建编辑、在线签约 |
| [勾选结算页](references/patterns/page-select-settle.md) | 可勾选卡片 + 行内金额输入 + 支付方式 + 凭证 + 底部合计与提交（一页完成） | 铺借额度还款 |
| [收银台](references/patterns/page-cashier.md) | Figma 聚合支付结构 | 线上还款 |
| [结果页](references/patterns/page-result.md) | 图标 + 标题 + 金额 + 信息网格 + 底部双按钮 | 还款结果 |
| [时间线记录页](references/patterns/page-timeline.md) | `van-steps` 竖向 + 变更前后对比 | 授信修改记录 |
| [底部弹窗 · 单选（滚轮）](references/patterns/page-picker-sheet.md) | 标题栏 + 关闭 + 单列滚轮（选中行灰底）+ 底部「确定」，组件 `MPickerSheet`（`MSelectField` 内置） | 所属销售组织、客户名称 |
| [底部弹窗 · 选择日期](references/patterns/page-date-picker.md) | 标题栏 + 关闭 + 年月日滚轮（选中行灰底）+ 底部「确定」CTA，组件 `MDatePicker` | 额度到期日 |
| [底部弹窗 · 筛选/多选](references/patterns/page-chip-sheet.md) | 标题栏 + 关闭 + 一排 3 个胶囊按钮（已选绿框浅绿底）+ 底部「确定」，组件 `MChipSheet` | 适用品线 |
| [底部弹窗 · 综合筛选](references/patterns/page-filter-sheet.md) | 标题栏 + 左侧 80 宽分组导航 + 右侧分组胶囊/输入框（展开/收起）+ 底部「重置 / 确定」，组件 `MFilterSheet` | 转款清账记录右上角「筛选」 |
| [按物料组分配录入页](references/patterns/page-bucket-allot.md) | 商家 / 账户的多钱包逐项填金额批量提交（可带排除规则、条件凭证、协议） | 账务归属转移、分销商现金退款 |

## 生成流程（阶段二）

1. 复制 `templates/project-starter/` 到目标目录 → `npm install`。
2. 删掉 `src/pages/Home` 示例，按需求文档建 `src/pages/<Module>/*.vue`，在 `src/router/index.ts` 注册。
3. mock 数据：`src/data/types.ts`（类型 + 状态字典）、`store.ts`（`reactive` 共享状态，跨页操作可见）、`services.ts`（业务动作）。
4. `npm run typecheck`（vue-tsc）必须 0 错误——**Vite dev 不做类型检查，模板错误会导致白屏**。
5. 后台起 `npm run dev -- --port <port>`，用 [quality-gates.md](references/overview/quality-gates.md) 的脚本做三宽度截图 + 关键流程点击。
6. 交付：**默认交付单个 HTML**——跑 `npm run build:embed`，把 `dist/index.html` 复制为 `<目标目录>/<需求名>.html`，用 `file://` 实测能打开并点一遍主要流程；同时给出每个页面的 hash 路由地址，说明 mock 假设与待确认项。开发调试仍用 `npm run dev`。

## 关键约定（AI 易错点）

- `<template>` 里不写 TS 类型注解；内联逻辑超过一个表达式就抽成 `<script setup>` 函数。
- 派生数据用 `computed`；`<script setup>` 里**不要 `export type`**，类型放 `.ts` 文件。
- 弹层（`van-popup` / `van-action-sheet`）**不要 `teleport="body"`**：留在 MobileShell 内，桌面预览时宽度才跟随 375 外壳。`showDialog` / `showToast` 函数调用挂 body，居中显示无影响。
- 每个页面只有 `MPage` 的 main 一个滚动区；不要在页面根上再写 `overflow:auto` 或 `height:100vh`。
- 金额一律 `MAmount`，颜色遵守 [components.md「金额颜色规范」](references/components/components.md)：无符号价格红、「+」红、「-」黑、不用绿；状态一律颜色 + 文字；按钮 / 可点区域高 ≥ 44（文字按钮 ≥ 32 且有足够间距）。
- 320 宽度下长文本：标题 `ellipsis`，键值网格 2 列，日期附注换行（不要和值挤在一行）。
- 不写 hover 交互；按压态用 `:active`。
- 双按钮左次右主：「上一步 / 取消」用 `type="primary" plain`（描边），主操作 `type="primary"`，同一组最多 1 个 primary。
- 反馈一律走 `@/utils/feedback`；全局覆盖样式写在 `vant-overrides.css`（非 scoped），不要在页面里改 toast / dialog 样式。

## PM Demo 模式

PM 只需对话 + 浏览器：agent 负责复制模板、安装、类型检查、起 dev server、截图自检、修错；对 PM 只说「已更新，刷新即可」和具体路由地址，不抛编译报错。不要新增「会话开始即自动安装 / 起服务」的 hook。
