# 底部弹窗 · 筛选 / 多选（按钮组）
**适用**：从一组短文本选项里多选（或单选）——适用品线、物料组、品类等。选项文案较短（≤7 字），数量十几个以内。
**来源**：融合项目设计稿 `1193:60033`「底部弹窗_筛选_物料组」（fileKey `fDUOekCZB3Iq6MEB69sTBH`）。
**组件**：`MChipSheet`（`src/components/msc/MChipSheet.vue`，模板已同步）。**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Credit/Edit.vue` 适用品线（多选）。
## 结构（375 宽）
```
遮罩 rgba(0,0,0,.6)
└─ 弹层：白底，顶部圆角 16，贴底，最高 540
   ├─ 标题栏 46：居中标题（16/22 Medium text-1，如「选择物料组」）；右侧 22×22 灰圆关闭图标，距右 16
   ├─ 间距 8
   ├─ 内容区（可滚动，左右 16）：一排 3 个胶囊按钮，横向 / 纵向 gap 8
   │   ├─ 按钮：h32、r16、padding 7/12、文字居中 12/18
   │   ├─ 未选：fill-2 #F2F3F5 底 + text-1 Regular
   │   └─ 已选：#ECF8F8 底 + 0.5px 主色 #22BBB3 边框 + 主色 Medium
   └─ 底部 CTA：pt16 / px16 / pb4 + 安全区；「确定」44 高胶囊，主色 16/22 Medium
```
## 用法
```vue
<van-field label="适用品线" required readonly is-link @click="showLines = true">…已选值（MTag weak 右对齐）…</van-field>
<MChipSheet v-model:show="showLines" v-model="form.productLines" title="选择适用品线" :options="PRODUCT_LINES" />
```
- `cols`：每行按钮数，默认 3；选项是公司名等长文案时传 `:cols="1"`（如账务归属转移「要转到的运营商」多选）。
- `v-model`：已选数组（按 `options` 顺序输出）；`multiple` 默认 true，传 false 为点选即单选；`@confirm` 返回结果。
- 点选只改弹窗内暂存，点「确定」才写回；点遮罩 / 关闭图标 = 取消。
- 选项多到一屏放不下时内容区滚动，标题栏与「确定」固定。
- 选项很长（>7 字）或需要搜索 / 分组时不要用本模板，改用 `MSelectField` 的列表或搜索选择页。
