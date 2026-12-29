# 时间线记录页

**适用**：单条数据的修改记录、审批 / 处理日志。
**实例**：`centers/settlement-center/templates/piso-mobile/src/pages/Credit/Logs.vue`。

```
MPage(title="修改记录")
├─ 白卡：对象名 16 Medium + 编号 · 范围 12 text-3
└─ 白卡（p12）
   └─ van-steps direction=vertical :active=0 active-color=var(--m-primary)
      └─ van-step × N（新 → 旧）
         ├─ 顶行：动作 MTag light（新建 success / 编辑 primary / 关闭·到期 danger / 还款 info）+ 时间 12 text-3
         ├─ 操作人 12 text-3（「张伟（运营商）」「系统」）
         └─ fill-1 变更块：每行「字段 text-3 · <s>旧值</s> → 新值」，新建只写新值
```

记录在 services / 保存逻辑里统一写入：所有修改（含状态变更、还款、系统到期）都进记录，无变化不写。
