# 底部弹窗 · 选择日期
**适用**：表单里「选择日期（到天）」——额度到期日、生效日等。点击表单项（只读 + 箭头）从底部弹出。
**来源**：融合项目设计稿 `2858:44519`「底部弹窗_单选时间_日」（fileKey `fDUOekCZB3Iq6MEB69sTBH`）。
**组件**：`MDatePicker`（`src/components/msc/MDatePicker.vue`，模板已同步）。**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Credit/Edit.vue` 额度到期日。
## 结构（375 宽）
```
遮罩 rgba(0,0,0,.6)
└─ 弹层：白底，顶部圆角 16，贴底
   ├─ 标题栏 46：居中「选择日期」16/22 Medium text-1；右侧 22×22 灰圆关闭图标（#F2F3F5 底 + 黑 ×），距右 16
   ├─ 间距 8
   ├─ 滚轮 343 宽（左右 16）：年 / 月 / 日 三列，5 行 × 46 = 230 高
   │   ├─ 选中行：fill-2 #F2F3F5 底，左右铺满、圆角 8，文字 16/22 Medium
   │   └─ 其余行：14/20 Regular，离选中行越远越淡（≈70% → 40%）
   └─ 底部 CTA：pt16 / px16 / pb4 + 安全区；「确定」44 高胶囊，主色 #22BBB3 白字 16/22 Medium
```
选项文案带单位：`2025年` `8月` `6日`。
**滚动交互**：三列均可上下滑动选择——触屏手指滑动（带惯性、停下吸附到格）；桌面预览鼠标按住拖拽，或光标停在某列上滚轮每次前进 / 后退一格（年 ±1、月 ±1、日 ±1，越出 min/max 或月份范围忽略，日自动按当月天数收敛）。Vant picker 原生只响应触摸事件，鼠标 / 滚轮由 `MDatePicker` 内部补，页面无需处理。
## 用法
```vue
<van-field :model-value="form.dueDate" label="额度到期日" readonly is-link placeholder="请选择" @click="showDate = true" />
<MDatePicker v-model:show="showDate" v-model="form.dueDate" :min-date="tomorrow" :max-date="maxDate" />
```
- `v-model`：`YYYY-MM-DD` 字符串；`v-model:show`：显隐；`title` 默认「选择日期」；`@confirm` 返回所选日期。
- `min-date` / `max-date` 约束可选范围（如「只能选今天以后」传明天）；已选值超出范围时打开后回落到边界。
- 点遮罩 / 右上角关闭 = 取消，不改值；点「确定」才写回。
- 不要再用 `van-date-picker` 自带的顶部「取消 / 确认」工具栏，也不要把日期选择塞进 `MSelectField`。
