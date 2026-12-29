---
name: msc-board-page
description: "MSC 定制：看板 / 强筛选列表页的统一页面外框（页签 + 单张大白卡 + 标题折叠钮 + 浅灰筛选面板 + 看板总览 + 工具栏 + 表格分页）。用于生成看板页、带筛选和 KPI 的列表页，或把新页面并入已有 MSC 工程时对齐样式。"
user-invocable: false
---
# MSC 看板 / 强筛选列表页：统一页面外框

MSC 的看板类页面（筛选 + KPI + 列表）一律用同一套外框，保证新页面与已有页面看起来是同一个产品。脚手架已内置三个组件，直接用，不要各页自己写一套：

| 组件 | 作用 |
|---|---|
| `src/components/PageCard.vue` | 外框：顶部页签（首页图标，primary-6 激活）+ 整页单张大白卡 + 标题区折叠钮。插槽 `#filter` / `#kpi` / 默认（列表区）/ `#extra`（弹窗、抽屉） |
| `src/components/FilterGrid.vue` | 筛选栅格（见 [msc-filter-grid.md](msc-filter-grid.md)），**自带筛选面板底色** |
| `src/components/KpiCards.vue` | 看板总览指标卡（见 [msc-kpi-cards.md](msc-kpi-cards.md)） |

## 页面骨架
```vue
<PageCard title="页面名称">
  <template #filter>
    <FilterGrid :defs="defs" @query="doQuery" @reset="doReset">
      <template #field="{ def }"> …按 def.key 渲染 a-input / a-select / a-range-picker … </template>
    </FilterGrid>
  </template>
  <template #kpi><KpiCards :items="kpis" /></template>
  <!-- 默认插槽：列表区 -->
  <a-space :size="8" class="toolbar">
    <a-button type="primary"><template #icon><IconPlus /></template>新建</a-button>
    <a-button><template #icon><IconDownload /></template>导出</a-button>
      </a-space>
  <a-table :pagination="pagination" :row-selection="{ type: 'checkbox', showCheckedAll: true }" … />
  <template #extra> 弹窗 / 抽屉 </template>
</PageCard>
```

## 统一要求（硬规则）
1. **筛选面板底色**：`background: var(--color-fill-1)` + `1px solid var(--color-border-3)` + `border-radius: var(--border-radius-medium)` + `padding: 12px`。已写进 `FilterGrid.vue` 根节点（`.pg-filter-panel`），用 FilterGrid 即自动满足；**不要把筛选项直接裸放在白卡上**。
2. **外框**：页签 + 单张大白卡（`--border-radius-large`，`box-shadow: 0 1px 4px rgba(0,0,0,.05)`，card body padding 16）；标题 18/600；标题行右侧是筛选区折叠钮（28×28，双箭头图标）。
3. **分区标题**：「看板总览」15/600，分区间距 20。无需再写「筛选项」「列表」标题。
4. **筛选区按钮**：重置（刷新图标）+ 查询（搜索图标，primary），展开/收起链接在重置左侧；筛选项占位符统一「请选择」。
5. **列表工具栏**：表格上方左对齐一排按钮——主操作（新建，primary）在前，然后「导出」，都带图标，下距 12。**不放「刷新数据」按钮**。
6. **表格**：不加 `bordered` 外框；带勾选列；分页 `showTotal / showJumper / showPageSize`，档位 `[10,20,30,50]`；**分页器一律「填充宽度」**：「共 N 条」靠最左，页码 / 每页条数 / 前往靠最右（全局样式已内置在 `arco-overrides.less`，不要在页面里再覆盖，弹窗、抽屉里的表格同样适用）；状态用 `a-tag` 语义色；操作列链接 `flex` 等距 12、不换行；宽表用 `:scroll="{ x: 总宽 }"`，操作列 `fixed: 'right'`。
7. **图标**：业务/按钮图标一律从 `@arco-iconbox/vue-pangea-mobile` 命名导入（Plus/Download/Refresh/Search/Delete/DoubleUp/DoubleDown 等都有），不要混用 `@arco-design/web-vue/es/icon`。
8. **明细弹窗内容**：筛选项用「上下布局」（标签在上、控件在下），不要左右并排；不放「共 N 条记录 · 门店 X 家…」这类摘要文字（分页自带「共 N 条」）；底部不放「关闭」，改放右对齐的主按钮「导出」（带下载图标），关闭用右上角 ×。
9. **操作列链接**：撤回等常规操作用默认链接色（primary-6），仅删除用 `status="danger"`，不再用 warning/success 色。
10. **状态 tag 颜色**（统一按语义，用 `src/utils/statusTag.ts` 的 `statusColor(文案)`，不要各页自己写映射）：进行中/审批中/已提交/已开始/待… = 蓝 `arcoblue`；已完成/已通过/已审批/已认购/已上样/已盘点 = 绿 `green`；已结束/已撤回/关闭/取消 = 灰 `gray`；未开始/草稿/暂存/未认购/未上样/未盘点 = 灰 `gray`；超时/异常/已驳回/不通过/失败 = 橙 `orange`。
11. **弹窗**：`modal-class="pg-modal"` + `align-center` + `title-align="start"`；表格类弹窗宽 1000、配 `:footer="false"` 时自己在底部放「关闭」；筛选条放表格上方、摘要 + 导出同一行。

## 表单页标题栏（新建 / 编辑 / 查看整页，设计稿动效参考「信鸿3.0」视频）
表单类整页（点「新建」切到整页表单）用 `PageCard` 的 `show-back` + `@back` 即可，标题栏规范已内置：
- **返回箭头**在标题左侧：`IconLeft`（16px），按钮 **32×32、无底色、无边框**，颜色 `--color-text-2`；**悬停**出现 `--color-fill-2` 底、`--border-radius-medium` 圆角。**不要**用带边框的默认按钮，也不要用 `type="text"` 的描边/hover 变色。
- **标题**：18 / 600，与箭头同一行垂直居中；右侧放 取消 / 保存草稿 / 提交 等操作按钮。
- **标题栏上下内边距各 12px**（行高 32 → 栏高 56），**下方有 1px `--color-border-2` 通栏分隔线**：用负外边距抵消白卡 16px 内边距（`margin: -16px -16px 16px; padding: 12px 16px; border-bottom: 1px solid var(--color-border-2)`），线要铺满卡片左右边缘，不是缩进的。
- **标题栏锁顶，内容区独立滚动（新建 / 编辑 / 查看 / 审批 等所有表单、详情整页统一）**：标题栏（返回箭头 + 标题 + 右侧操作按钮）固定在页面顶部不随内容滚动，**只有下方内容区上下滑动**；滚动条只出现在内容区（不贯穿标题栏）。
  - 用 `PageCard` 的 `show-back` 时已内置；**不用 `PageCard` 的整页（自带页头的新建 / 查看页）一律用 `src/components/FormPageShell.vue`**：`<FormPageShell><template #head>页头（FormPageHead / DetailHead）</template>…内容…</FormPageShell>`；
  - 实现要点：外壳根节点 `height: 100%`（占满全局 Layout 内容区），`display:flex; flex-direction:column`；标题栏 `flex:none`，内容区 `flex:1; min-height:0; overflow-y:auto`；**不要用 `position: sticky` 硬凑**（滚动条会穿过标题栏）；
  - 校验失败自动定位到首个错误项时，滚动发生在内容区内，标题栏保持不动；弹窗、抽屉等 teleport 内容不受影响。
- 列表页（无返回箭头）不加分隔线，保持原有筛选面板紧跟标题。
- 表单页小标题（基本信息 / 盘点范围 …）样式保持各页统一；如设计稿不带前缀竖杠则不要加。
- **表单 / 详情页模块分区（新建 / 编辑 / 查看页统一，必须用 `src/components/PageSection.vue`）**：每个模块（基本信息 / 素材信息 / 附件 / 派发名单 / 流转记录 …）都用一个 `<PageSection title="…">` 包起来，不要自己手写 `section + h2`：
  - 标题 16 / 600，**标题左侧带展开 / 收起三角**（`IconCaretRight`，展开时旋转 90°；点标题或三角都可切换；内容用 `v-show` 收起，保证表单已填内容和校验不丢）；
  - **每个模块下方加 1px `--color-border-2` 横线**（收起后横线仍保留）；**最底部的最后一个模块不加线**（`.ds:last-child { border-bottom: 0; padding-bottom: 0; margin-bottom: 0 }`）；模块内 `padding-bottom: 20px`、与下一模块 `margin-bottom: 20px`；
  - 标题右侧的计数 tag、小问号提示放 `#tag` 插槽（点击它不会触发收起），右侧操作放 `#extra`；
  - 只有一个模块的表单页同样套用；表单底部若还有取消 / 提交按钮行，它不算模块，模块下方的横线照常显示。
- 表单页里的灰底信息块（如基本信息下的申请人信息条）圆角用 `--border-radius-large`（8px）。
- **审批类整页**（自带页头的审批详情）的返回箭头与表单页统一：32×32、无底色无边框、悬停 `fill-2` 圆角底；「当前节点」之类的状态 tag 不加外边框（用默认填充 tag，不加 `bordered`）。
- **只读字段 = 文本样式，任何模式都一样**：只要字段「不可编辑」（系统自动带出的申请日期、SAP 额度、占用、超期、审核额度、分析结果等，或查看 / 审批页中无权修改的字段），一律渲染为 **label + 文本值**（`text-1`、行高 32，空值「—」，金额千分位两位小数，系统生成中的内容可用 `text-3` 灰字提示）。**不要**用 `disabled`（灰底灰字），**也不要**用 `readonly` 的输入框（外观仍是可输入的白底框）。输入控件只留给真正可编辑的字段。
- **查看页 / 详情页的字段一律是文本样式，不是禁用样式**：「禁用」（灰底输入框）只用于**有明确禁用条件**的编辑场景（例如「选了否就禁用上样门店」「系统自动带出、编辑时不可改」），**不要**把只读查看页做成一堆禁用的输入框。查看页 = label + 文本值（含明细表格的单元格、附件区的上传入口与删除也一并隐藏）。同一个表单组件在 `edit` 模式用输入控件，在 `readonly`（查看）和 `approve`（审批）模式下只读字段渲染为文本。
- **审批页里的只读字段用纯文本展示，不用禁用输入框**：本节点无权修改的字段、系统带出的字段（SAP 额度、占用、超期等）都渲染为 label + 文本值（`text-1`，行高 32，空值显示「—」，金额按千分位两位小数）；只有当前节点有权修改的字段才用输入控件。明细表格里同理（只读单元格直接显示文本）。
- **多节点流程步骤条**一律用 Arco `a-steps`（`small`、`:current="当前序号"`），不要自己用 div 拼圆点和连线。
- 表单页的查看态返回按钮文案统一为「返回」（不是「返回列表」）。
- 工具按钮行（导入 / 导出 / 删除）上下间距相同（各 12px）。

## 筛选交互：草稿 / 生效分离
筛选控件绑 `draft`，点「查询」才 `Object.assign(applied, draft)` 并回到第 1 页；「重置」同时清 `draft` 和 `applied`。列表与 KPI 都由 `applied` 驱动。KPI 带「默认显示本月…」说明时，筛选生效后可改为「当前筛选范围：…」或隐藏说明。

## 并入已有 MSC 工程时
- 先读目标工程里现有页面的外框（例如 `BoardShell.vue`），**复用或照抄它**，别另起一套；本页面外框与它对不上时，以已有工程为准，改本 skill 的组件去适配。
- 加路由：在 `GlobalLayout` 子路由追加；加菜单：在 `GlobalLayout.vue` 的 `modules[].menu` 里新增分组 + 叶子项（叶子 `key` 填路由路径）。
- 不要改已有页面和公共壳层；工程里原有的 token 违规（`check:tokens` 报错）不属于你的改动范围，如实告知用户，用 `vue-tsc --noEmit` + `vite build` 单独验证自己的改动。

## 踩坑与经验
- **`check:tokens` 禁止写死圆角**：KPI 芯片 10px 写成 `calc(var(--border-radius-large) + 2px)`；图表/芯片的强调色 hex 写在 `<script>` 里（如 `#00aaa6`）不受限，样式块里不能出现裸 hex。
- **弹窗顶部提示条 `pg-modal-alert`** 的样式必须在全局 `arco-overrides.less`（脚手架已补）；写在页面 scoped 里命中不到 teleport 出去的弹窗。
- **大表单抽屉**：抽屉宽度默认 720；内容含 8 列以上的表格或「表单 + 右侧预览」并排时可放宽到 960，并在交付说明里写明偏离。
- **a-table 跨页勾选**：`v-model:selected-keys` 用 `row-key` 的唯一值，翻页后勾选保留；删除后要同步清掉已删行的 key。
- **多选下拉里的人名搜索**：`allow-search` + `:filter-option`，用拼音映射表同时匹配汉字和拼音/首字母。
- **起预览**：用 `npm run dev -- --port <端口>`；不要在 `node_modules` 不完整时用 `npx vite`（会提示安装别的版本卡住）。端口被占用时 Vite 会自动换，以输出的实际端口为准。
- **归档目录里临时 `npm install` 的产物**（`node_modules`、`dist`）用完删除，只留源码。
