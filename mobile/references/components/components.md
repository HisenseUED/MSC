# 公共组件（`src/components/msc/`，统一从 `@/components/msc` 导入）

「碰到哪个做哪个」：每个组件注明 Figma 来源节点；没有 Figma 节点的标「推导」，Figma 补齐后回来对齐。

## MPage · 页面骨架
| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | string | — | 导航标题 |
| `showBack` | boolean | true | 是否显示返回 |
| `backTo` | string | — | 指定返回目标（结果页用，防回到已提交表单） |
| `padded` | boolean | true | 内容区 8px 边距 + 20 区块间距 |

插槽：`right`（导航右侧）、`sticky`（吸顶筛选）、`default`（内容）、`footer`（底部栏）。

## MNavBar · 导航栏（Figma 5342:6023 navbar-titie）
高 88 = 状态栏 44 + 标题栏 44。props：`title`、`showBack`、`backTo`、`drawStatusBar`（默认 true，绘制状态栏）、`statusTime`（默认 9:41）；`#right` 插槽，`@back` 事件。一般不直接用，由 MPage 包含。

## MStatusBar · 顶部状态栏（Figma 2417:3503）
白底 44 高，左时间（`time` 可变，默认 9:41）+ 右侧蜂窝/Wi-Fi/电池（CSS/SVG 绘制，固定）。
- **默认绘制**（`drawStatusBar=true`）：桌面预览、还原设计稿时用，1:1 呈现。
- 真机 H5 若用系统状态栏，给 MPage / MNavBar 传 `:draw-status-bar="false"`，退化成 `env(safe-area-inset-top)` 占位，不画时间和图标。

## MFooterBar · 底部操作栏（Figma 2537:11034）
| prop | 值 | 说明 |
|---|---|---|
| `variant` | `'bar'`（默认）/ `'plain'` | 白底分割线 / 透明 |

插槽：`summary`（左侧合计）、`default`（按钮，自动等分，强制 44 高胶囊）。双按钮左 `plain primary`、右 `primary`。

```vue
<MFooterBar>
  <template #summary>
    <p class="sum-label">已选 2 条 · 本次还款</p>
    <MAmount :value="total" size="lg" tone="danger" />
  </template>
  <van-button type="primary" :disabled="!ok" @click="next">下一步</van-button>
</MFooterBar>
```

## MAmount · 金额（Figma 2537:10959 / 10983 / 11008）
| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | number | — | 金额（元） |
| `size` | `sm` `md` `lg` `xl` | `md` | 档位见 tokens.md §3 |
| `tone` | `auto` `danger` `muted` | `auto` | auto 按符号上色：无符号 / 「+」红、「-」黑；`danger` 与 auto 相同（兼容旧写法）；`muted` 灰仅用于禁用钱包。没有黑色 / 绿色选项 |
| `showPlus` | boolean | false | 正数带「+」（流水） |
| `symbol` | string | `¥` | |

千分位、两位小数、自动 aria-label。「已用」想显示负号就传负值（自动黑色）。

## 金额颜色规范（强制）
- **只有表示价格的数字用红色**（`--m-danger #FF3333`）；计数、条数、日期、编号等非价格数字一律不用红。
- **无符号价格 → 红色**；价格前带 **「+」→ 红色**；价格前带 **「-」→ 黑色**（`--m-text-1`）。余额、额度、合计、汇总、钱包总额都按此执行。
- **金额不用绿色 / 品牌色**（不再有 `tone="primary"` / `tone="default"`、success 绿的「可用」等写法）。
- 已内置在 `MAmount`：页面里不用传 tone，直接 `<MAmount :value>` 即可；`muted` 灰仅用于禁用钱包。
- 已确认的例外（保持现状，不套用红色）：
  - 深色 / 渐变横幅上的白字金额（分销商资金、铺借额度还款顶部横幅）
  - 灰色说明文字里的「剩余 ¥x」、校验 / 报错提示文案里的金额（账务归属转移、分销商现金退款录入页）
- 其他规则覆盖不到的情况先问用户。


## MTag · 标签（Figma 2537:10996）
| prop | 值 | 说明 |
|---|---|---|
| `variant` | `light`（默认）/ `outline` | light：状态胶囊 12/18 浅底；outline：Figma 规则标签 10/14 0.5 描边 |
| `color` | `primary` `success` `warning` `danger` `info` `default` | |

状态字典放 `data/types.ts`（如 `WALLET_STATUS: Record<Status, { text, color }>`），模板里 `<MTag :color="X[s].color">{{ X[s].text }}</MTag>`。

## MCard · 白卡（Figma 2537:10977）
`clickable`（按压态 + `@click`）。插槽：`header`（flex 两端对齐，左标题右状态）、`default`、`actions`（顶部分割线、右对齐、间距 20，放 MLink）。内部元素间距 12。

## MSection · 区块（Figma 2537:10973）
`title`；插槽 `extra`（右侧 12/18 text-3：计数、说明、MLink）。标题与内容间距 8。

## MSummaryCard · 汇总卡（Figma 2537:10956）
| prop | 默认 | 说明 |
|---|---|---|
| `label` | — | 上方说明 14/20 |
| `value` | — | 金额（xl 档） |
| `tone` | `danger` | `auto` / `danger`，均按金额颜色规范上色（无符号红、「-」黑） |
| `align` | `center` | `left` 左对齐 |

插槽：`default`（金额下方说明 12/18，可放 MTag / 倒计时）、`extra`（再下方的标签行）。

## MField / MFieldGrid · 键值（推导）
`MFieldGrid`：`cols` 2（默认）/ 3，`plain` 去掉灰底。`MField`：`label`、`value`（空值显示「—」），或默认插槽放 MAmount / 自定义内容；`#label` 插槽可替换 label（如 label 文字 + 12 箭头的可点按钮，见分销商资金「铺借应收」）。

## MLink · 文字按钮（推导）
主色 14/20，`danger`、`disabled`；`@click` 已 `.stop`，可放在 clickable 卡片里。

## MSearch · 搜索框（信天翁 43:2939）
浅灰底 `#F2F3F5` 44 高胶囊、左放大镜、placeholder；有输入时右侧出现灰色圆形清除按钮。
props：`v-model`、`placeholder`（默认「请输入关键字」）、`round`（默认 true）、`disabled`、`readonly`；事件 `search`（回车）、`clear`。
插槽：`#prefix`（左侧地区下拉等，带竖分隔）、`#suffix`（右侧「搜索」按钮 / 「查看管辖门店」链接 / 筛选 / 扫码）。
吸顶搜索条用 `bar`（业务稿 5345:6851：白底 44，内 32 高 r16 灰胶囊），后面紧接 `MFilterBar`，**导航栏 / 搜索条 / 筛选栏之间不加分割线**（均白底，下方才是灰底内容区）。
列表页搜索一律用它替代 `van-search`；放在白底吸顶区里（底色 `#F2F3F5` 在白底上才有对比）。

## MFilterBar / MFilterButton · 筛选栏（信天翁 53:3074）
`MFilterBar` 包 `van-dropdown-menu`（高 44、选中主色、无阴影，由 vant-overrides 统一）；内放 `van-dropdown-item`；放 `#sticky`。箭头用设计稿 12×12 实心倒三角（`assets/icons/filter-arrow.svg`，mask 着色，展开翻转）。**已选值态**（文字主色加粗 + 箭头主色，业务稿 5351:5935）：每个 `van-dropdown-item` 加 `:title-class="v !== 'all' ? 'is-selected' : ''"`（**必须用字符串，见下方避坑**）。**下拉面板**（融合稿 22090:149900，样式全部收在 `MFilterBar` 组件内，不再放全局）：白底、最高高度 428（`--m-filter-panel-max`）、超出时在面板右侧出现 4px 灰色滚动条（其余位置仍全局隐藏滚动条）、底部圆角 16、遮罩 rgba(0,0,0,.6)；选项 14/20、px16 py12，当前项主色 Medium + 右侧 18 单选勾（`assets/icons/radio-checked.svg`）。客户名称这类选项很多的筛选直接用它。`MFilterButton` 用于“筛选”这类打开抽屉的单项。

> ⚠️ **避坑：`van-dropdown-item` 的 `title-class` 只能传字符串**（Vant 4.10.2 实测）。同时传 `:options` 和对象 / 数组字面量 `:title-class="{ ... }"` 时，每次渲染都是新引用，`DropdownMenu` 互相触发重渲染 → `Maximum recursive updates exceeded in <van-dropdown-menu>`，页面打开即卡死（PISO 上线时交易流水 / 银联商户号 / 转款清账记录 / 账务归属转移 4 页中招）。
> - 写法：`:title-class="v !== 'all' ? 'is-selected' : ''"`；带搜索的自绘项（`MFilterSearchItem`）也统一用字符串。
> - 自查：`grep -rn 'title-class="{' src`，命中即改。
## MFilterSearchItem · 带搜索的筛选项
选项很多（如客户名称）时在 `MFilterBar` 里替代 `van-dropdown-item`：面板顶部一个 `MSearch bar`，下面可滚动选项列表，整体最高 428。props：`v-model`（选「全部」为空串）、`options: string[]`、`label`（未选时标题）、`allText`、`searchPlaceholder`；关闭自动清空搜索词。铺借额度页顶部筛选只有它一个。
## MActionRow · 页面独立按钮（业务稿 5350:5632 / 5351:5936）
1~N 个等宽浅色块横排：高 34、圆角 8、底 `--m-primary-alpha-15`、12 Medium 主色 + 右箭头、间距 12。
图标二选一：不传 `icon` → 文字后右箭头（5350:5632，入口跳转类）；传 `icon: 'plus'|'import'|'export'` → 文字左侧 12 图标、无箭头（5351:5936，新建 / 导入 / 导出类操作）。
props：`actions: {key,text,icon?,disabled?}[]`、`hint`（底部 12/18 灰说明，可选）；事件 `click(key)`。用于列表页顶部的入口操作（签约 / 新建 / 导入）；页面底部主操作仍用 `MFooterBar`。
## MSectionTitle / MSection · 模块标题（业务稿 5350:5729）
左标题 16/22 Medium，右侧操作可选，距屏幕左右 12（页面 gutter 8 + 4）。`MSection` 已内置它，一般直接用 `MSection`。
- 有操作：`action-text="同步签约状态" action-icon="refresh" :loading @action="..."`（12 Medium 主色）。
- 灰字说明：`#extra` 插槽（“共 N 条”“必填”）。
- 无操作：只传 `title`。
## MNoticeBar · 通知栏（信天翁 198:5223）
`type`：`warning`（默认橙）/ `success`（主色）/ `danger` / `info`；`text` 或默认插槽；`icon` 喇叭图标；`closable` 关闭；`arrow` 右箭头 + `@click`；`wrap` 多行（默认单行省略）；`round` 圆角 8（放在页面内容区或卡片里时用；贴导航栏通栏时不要）。12/18，px16 py8，最小高 34。颜色走 `--m-notice-*` token。
**默认用无左侧图标的版本**（不传 `icon`）。替代 `van-notice-bar`（含失败原因、冻结提示、演示页提示）。
## MSelectField · 单选字段（推导）
`v-model`、`label`、`options: {text, value, disabled?}[]`、`placeholder`、`required`、`disabled`、`name`、`rules`。点击弹出底部 `van-picker`。放在 `van-cell-group inset` 里。

## MPayMethods · 在线支付方式（Figma 2537:11012）
`v-model: PayChannel`（`wechat` `alipay` `unionquick` `qrcode`）。图标来自 Figma 导出 SVG，行高 48，右侧 18 单选图标。

## MDialog · 富内容对话框（信天翁 72:1595）
见 [feedback-and-buttons.md](feedback-and-buttons.md) §3。纯文字确认用 `confirm()`，不要用 MDialog。

## MEmpty · 空状态（推导）
`description`；默认插槽放引导按钮。

## Vant 原生组件的使用约束

| 组件 | 约束 |
|---|---|
| `van-cell-group inset` | 外层加 `margin:0; border-radius: var(--m-radius-card)`，与卡片对齐 |
| `van-field` | 数字用 `type="number"` / `digit`；错误用 `:error-message`；`input-align="right"` 用于金额 |
| `van-popup` | `position="bottom" round`，**不 teleport** |
| `van-dropdown-menu` | 只放 `#sticky`；选项 ≤ 3 个下拉 |
| `van-list` | `v-model:loading` + `:finished`；外层 flex gap 8 |
| `van-uploader` | `accept` 限定类型 + `:before-read` 二次校验 MIME + `:max-size` + `@oversize` 提示 |
| `van-notice-bar` | 卡片内警示：`wrapable :scrollable="false"`，color / background 传 `var(--m-*)` |
| `van-steps direction="vertical"` | 时间线记录 |
| `van-action-sheet` | 导航「操作」菜单；未开放项用 `subname` 标注 |
| `van-button` | 规范见 feedback-and-buttons.md §1；导航栏右侧用 `size="mini" plain type="primary"` |
| `showToast` / `showDialog` 等函数 | **不直接用**，走 `@/utils/feedback` |

## 新增组件流程
1. Figma 里找对应节点 → `get_design_context` 取尺寸 → 实现为 `M<Name>.vue`，文件头注释写 Figma Node ID。
2. 在本文件补一节，在工作区 `design-figma-reference-mobile.md` §6 登记节点。
3. `templates/project-starter/src/components/msc/` 同步一份并在 `index.ts` 导出。

## 弱化绿 tag（MTag variant="weak"）
信天翁 `163:1806`：底 `#ECF8F8`、无描边、圆角 4、padding 2/4、主色 10/14 Medium。用于卡片内产品品类 / 分类标签（铺借额度）。

## 铺借额度卡片（业务稿 5351:6244）
白底 r12，内边距 12。头部：左（名称 16/22 Medium + 「所属销售组织 xxx」12/18 text-3，gap 4）、右（`MTag variant="weak"` 品类，gap 4，居右）；头部下 12 → 额度 20/28 Medium text-1 + 「元」12/18 Medium（pt7 pb3，gap 2），下 8 → 键值行 14/20（label text-3 + 值 text-1，gap 4；「额度到期日 / 创建时间」一排 2 列各占 50%），下 12 → 按钮行 h32 右对齐 gap 8。按钮为 **0.5px 线框**：主要 border `#22BBB3`，次要 border `#C9CDD4` + text-1 字。

## 卡片操作按钮（MCard #actions）
卡片内的操作按钮放在**右下角**，无分割线。不要用 `MLink` 做卡片操作。
- **主要按钮**：按钮规范「线框按钮类型 · 线框绿 · 32 尺寸 · 默认状态」：`<van-button plain type="primary" size="small">`。
- **次要按钮**：「线框按钮类型 · 线框灰 · 32 尺寸 · 默认状态」：`<van-button plain class="m-btn-gray" size="small">`（白底、gray-4 `#C9CDD4` 边框、text-1 字，定义在 `vant-overrides.css`）。
- **多个按钮间距 8px**（`.m-card__actions` 已内置 `gap: 8px`）。排列左次右主；单个按钮用主要样式；同一卡片最多 1 个主要按钮。
## 卡片内金额编辑行（MAmountInput）
`<MAmountInput v-model="x" label="本次还款" placeholder="请输入还款金额" :error="…" @focus />`。顶部 1px 分割线、上 10；左 label、右金额框宽 140 右对齐（fill-1 底、圆角 8、padding 6/12、¥ + 数字 Medium 右对齐），label 与金额框上下居中；错误右对齐显示在框下。铺借还款「本次还款」、现金退款「退款金额」统一用它，不要再在页面里手写。

## 快捷入口（MQuickEntry · 业务稿 `5369:9440` / `5358:8386` 金刚区）
`<MQuickEntry :items="[{ key, name, icon }]" @select />`。白卡圆角 12、padding 12（右 0）、各项等分无间距；每项 40×40 圆形浅色底 + 居中 20 Arco 线性图标（`assets/icons/entry-*.svg`，取自设计稿：上账 橙 #FFF7E8/#FF9A2E、退款 蓝 #F0F6FF/#85A9FF、转移 青 #E8FFFB/#5EDFD6、记录 浅蓝 #E8F7FF/#70B8FF）+ 12/18 text-1 名称，图标与文字间距 6。≤5 项等分整行，多了横向滚动。用于页面顶部的功能入口，替代导航栏「操作」弹出面板。

## 上传（MUploader · 融合稿 `4924:105897` uploader）
`<MUploader v-model="files" label="添加图片" note="注：…" />`。78×78 上传位（fill-1 `#F7F8FA` 底、圆角 8，上传图标 28 + 文案 10 Medium 居中），已选缩略图同尺寸、间距 12；下方注意事项 12/18 text-3，与上传位间距 12。内部校验仅图片 MIME（JPG/PNG/BMP）与大小上限（默认 10MB、最多 3 张），不要再自己写 `van-uploader` + `before-read`。

## 单选弹窗（MPickerSheet / MSelectField）
融合设计稿 `1193:84733`。单列滚轮，`MSelectField` 内部使用；与 `MDatePicker` 共用外壳 `MWheelSheet`。规格见 patterns/page-picker-sheet.md。

## 筛选 / 多选弹窗（MChipSheet）
融合设计稿 `1193:60033`。`<MChipSheet v-model:show v-model :options />`，规格见 patterns/page-chip-sheet.md。

## 综合筛选弹窗（MFilterSheet）
融合设计稿 `1537:128212`。入口放在 `MFilterBar align="start"` 的 `#action` 插槽（`MFilterButton`，营销云 5351:6668 下拉+筛选合并栏），点击打开：
`<MFilterSheet v-model:show="show" v-model="value" :sections="sections" />`；`sections: FilterSection[]`（`key/title/type: chips|input/options/multiple/cols/placeholder`）。草稿态编辑，点「确定」才写回 v-model，「重置」清空草稿。规格见 patterns/page-filter-sheet.md。

## 日期选择弹窗（MDatePicker）
融合设计稿 `2858:44519`。`<MDatePicker v-model:show v-model min-date max-date />`，结构与规格见 patterns/page-date-picker.md。

## 表单项（field-input · 信天翁 `204:1333`）
录入页的每一行都是一个表单项，全部用 `van-field` / `MSelectField`，样式由 `tokens.css` + `vant-overrides.css` 统一，页面里不要再单独改。
- **横排（默认，行高 48）**：白底，左右内边距 12，上下 14；左 label 14/20 Medium `text-1`，必填红星 `#F83A3A` 在 label 前、间距 2；label 与值间距 12；值 14/20 **右对齐**，占位 `text-3 #86909C`，有值 `text-1`。行间分割线 1px `#E5E6EB`，左右各缩进 12。
- **箭头**：选择类（`MSelectField`、日期、多选）值右侧 `>` 箭头，色 `text-3`。
- **信息图标**：label 后（主色 info 图标）说明字段含义，或值后（灰色 info 图标）看提示；点击弹轻提示 / 对话框。
- **单位后缀**：`#extra` 插槽放 `<span class="m-field__unit">元</span>`，与值间距 4。
- **竖排（行高 72）**：`class="m-field--stacked"`；label 在上，间距 4，值在下左对齐；用于长文本、备注、需要整行宽度的输入；选择类竖排箭头在行右侧。
- 多选结果（tag 列表）放值区右对齐；校验错误用 `error-message`（右对齐时加 `error-message-align="right"`）。
- 容器：`van-cell-group inset`（圆角 12）包若干表单项，分组标题用 `MSection`。

## 键值字段（MField）
默认 label 12 灰、值 14 `--m-text-1`（黑）。值一律用默认文字色，不要把“是/否”等单独着主色；需要强调 label 时在页面里 `:deep(.m-field__label){font-weight: var(--m-weight-medium)}`（银联商户号卡片的做法）。
