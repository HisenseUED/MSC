# 录入页

**适用**：新建 / 编辑一条业务数据（字段 3–15 个）。字段 ≤ 3 且无复杂选择时可改用底部弹层表单。
**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Credit/Edit.vue`。

## 页面结构

```
MPage(title="新建X / 编辑X")
├─ 提示（可选）：van-notice-bar（演示说明、费用提示）
├─ MSection(title="分组 1")
│  └─ van-cell-group inset（margin:0；radius 8）
│     ├─ MSelectField（单选，required）
│     ├─ van-field readonly（联动带出的只读值，placeholder 写「选择 X 后带出」）
│     └─ …
├─ MSection(title="分组 2") …
├─ 规则说明：12/18 text-3，padding 0 12
├─ 弹层：多选 popup、日期 popup（同页声明，不 teleport）
└─ #footer：MFooterBar（取消 plain / 保存 primary）
```

## 字段写法

| 类型 | 写法 |
|---|---|
| 文本 | `van-field v-model label required placeholder` |
| 数字 / 金额 | `type="number"`（可小数）/ `digit`（整数），`:error-message` 实时提示 |
| 单选 | `MSelectField` |
| 多选 | `van-field readonly is-link` + `#input` 插槽放已选 MTag outline；点开底部 popup：头部「取消 / 标题 / 确定」44 高 + `van-checkbox-group` 列表；确定才回写 |
| 日期 | `van-field readonly is-link` → popup + `van-date-picker :min-date :max-date`，值存 `YYYY-MM-DD` |
| 开关 | `van-field` + `#input` 放 `van-switch size=22`，`input-align="right"` |
| 上传 | `van-field` + `#input` 放 `van-uploader`；校验见 components.md |
| 编辑不可改 | `disabled`（如编辑时的客户） |

## 校验

- 两种方式选一种，同页不混用：
  - **`van-form @submit`**：字段 `:rules`，适合纯格式校验（Sign.vue）。提交按钮 `native-type="submit"`，取消按钮 `native-type="button"`。
  - **computed 实时错误 + 保存时汇总**：适合跨字段 / 业务规则（Credit/Edit.vue：品线占用冲突、额度不能低于已用、日期须晚于今天）。字段上 `:error-message` 即时显示，保存时 `validate()` 返回第一条错误 toast。
- 业务冲突提示要说清是谁占用、怎么处理（「已由 XX 维护，不能重复授信」）。
- 有副作用的保存（关闭仍有欠款的额度）先 `showConfirmDialog` 说明后果，危险色确认按钮。
- 编辑无变化时 toast「没有修改内容」，不写修改记录。
- 成功 `showSuccessToast` 后 `router.back()`。
