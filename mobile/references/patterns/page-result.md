# 结果页

**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Repay/Result.vue`。

```
MPage(title="X 结果", back-to="<业务首页>")
├─ 白卡（padding 32/16/24，居中，gap 8）
│  ├─ van-icon 56：成功 checked + success；待处理 clock + warning；失败 clear + danger
│  ├─ 标题 18/26 Medium（「还款成功」「已提交，待运营商确认」）
│  ├─ MAmount xl（无符号红）
│  └─ 说明 12/18 text-3：结果带来的状态变化 + 下一步会发生什么
├─ MFieldGrid（白底）：单号、方式、对象、时间、凭证名
└─ #footer：MFooterBar plain，「返回首页」plain + 「查看 X」primary
```

规则：`back-to` 指向业务首页，防止返回到已提交的表单；跳转用 `router.replace`；说明文案必须写「之后会发生什么」（如「运营商确认后自动恢复额度；若被拒绝需重新发起」）。
