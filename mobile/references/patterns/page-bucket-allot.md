# 按物料组分配录入页

**适用**：对一个对象（商家 / 账户）的多个钱包（按物料组 / 品线拆分）逐项填金额后批量提交。转移、退款、分摊都是这个形态。
**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Transfer/Form.vue`、`Refund/Form.vue`。配套列表用[卡片列表页](page-card-list.md)（商家列表，卡片 `#actions` 的 MLink 进入本页）。

## 结构

```
MPage(title)
├─ MSection(title="XX 信息")
│  └─ van-cell-group inset：只读对象名 + 关键选择项（如 MSelectField 目标运营商，required）
│  └─ 说明（可选）：排除规则等，12/18 text-3，px12
├─ MSection(title="按物料组 XX", #extra="默认全额，可修改")
│  └─ MCard × bucket
│     ├─ #header：左「钱包名 14 Medium + 物料组 12 text-3」，右「可选状态 MTag + 余额 + MAmount sm」
│     └─ van-field 金额：type=number、input-align=right、顶部 1px 分割线、:error-message（≤ 余额、非负）
├─ MSection(title="凭证", 条件出现)：van-uploader（JPG/PNG/BMP，before-read 校验）
├─ 协议：van-checkbox（默认勾选）+ 主色链接文字
└─ #footer：MFooterBar #summary「本次合计」+ MAmount lg（转移 primary / 退款 danger），提交 primary
```

## 规则

- 金额默认等于余额，`reactive<Record<id,string>>` 存字符串，`computed` 算合计与是否有错。
- 排除规则在数据层过滤（如退款排除 `rebate` 钱包），页面只渲染可操作的 bucket，并在说明里写明。
- 条件凭证：某项命中规则（如订单超 180 天）时才显示凭证区且变必填；用 `computed needVoucher` 控制显示 + 提交校验。命中项在卡片头加 `MTag warning` 标注（如「超 180 天」）。
- 提交校验顺序：必选项 → 金额格式 → 合计 > 0 → 条件凭证 → 协议；每步用 `toast()` 给出具体原因。
- 提交后 `router.replace` 到对应的记录 / 结果页，并带筛选参数（如 `/ledger?type=transfer`）。
- 共享内存 mock 下，提交会真实扣减余额，跨页可见；这是演示联动，不是 bug。
```
