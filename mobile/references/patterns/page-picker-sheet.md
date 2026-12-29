# 底部弹窗 · 单选（滚轮）
**适用**：表单里「从一组选项里单选」——所属销售组织、客户名称、运营商等；选项文案可以较长（公司名、组织名）。
**来源**：融合项目设计稿 `1193:84733`「底部弹窗_筛选_网格」（fileKey `fDUOekCZB3Iq6MEB69sTBH`）。
**组件**：`MPickerSheet`（单列滚轮，`MSelectField` 内部已使用）；外壳 `MWheelSheet` 与日期弹窗共用。**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Credit/Edit.vue` 所属销售组织、客户名称，`Transfer/Form.vue`、`Posting/index.vue`。
## 结构（375 宽，总高约 390）
```
遮罩 rgba(0,0,0,.6)
└─ 弹层：白底，顶部圆角 16，贴底
   ├─ 标题栏 46：居中「请选择」16/22 Medium text-1；右侧 22×22 灰圆关闭图标，距右 16
   ├─ 间距 8
   ├─ 单列滚轮（左右 16、343 宽）：5 行 × 46 = 230
   │   ├─ 选中行：fill-2 #F2F3F5 底，圆角 8，铺满整行；文字 16/22 Medium
   │   └─ 其余行：14/20 Regular，文字居中，离选中行越远越淡（≈70% → 40%），不换行
   └─ 底部 CTA：pt16 / px16 / pb4 + 安全区；「确定」44 高胶囊，主色 16/22 Medium
```
**滚动交互**：触屏手指滑动（惯性 + 吸附）；桌面预览鼠标按住拖拽，或滚轮每次前进 / 后退一个可选项（跳过 disabled）。
## 搜索（选项很多时）
客户名称、分销商这类选项多的单选，开启 `searchable`（`MSelectField` 与 `MPickerSheet` 都支持，`search-placeholder` 可改提示）：
- 标题栏下方加搜索条（`MSearch bar`：白底 44 高，内 32 高灰胶囊，放大镜 + 占位「请输入关键字搜索」，有输入时右侧清除）。
- 输入后按文字包含（忽略大小写）实时过滤滚轮；已选项不在结果里时自动落到第一项；无结果显示「没有匹配的结果」，此时点「确定」不关闭、不写回。
- 每次打开清空关键字。选项 ≤ 10 个的（销售组织、运营商）不需要搜索。
## 用法
- 表单项首选 `MSelectField`（label + 只读值 + 箭头，点击弹出本弹窗），`title` 默认「请选择」，可传 `title="选择销售组织"` 之类。
- 带搜索：`<MSelectField label="客户名称" :options="…" searchable search-placeholder="搜索客户名称" />`。
- 单独使用：`<MPickerSheet v-model:show="show" v-model="value" :options="[{ text, value, disabled? }]" />`。
- 点「确定」才写回；点遮罩 / 关闭图标 = 取消。
- 联动：上级选项变化后若下级已选值不在新范围内，清空下级（如换销售组织清空客户名称）。
- 选项是 3 列短文本按钮（品线、物料组）用 `MChipSheet`；需要多选或搜索的长列表不要用本模板。
