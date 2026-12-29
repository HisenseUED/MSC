# 模板：素材中心 · 全球官网工作台
- **适用场景**：「总部发起 → 按大区/国家派发 → 区域提交 → 总部确认上线」类的多角色协同流程，尤其是需要「派发名单」（大区分组 + 勾选收件人）的场景。
- **来源**：归档 `UX file/MSC-素材中心/全球官网工作台/`（v1.5，2026-12-18）。历次变更见同目录 `demo-CHANGELOG.md`。
## 页面清单
| 页面 | 目录 / 路由 | 页型 |
|---|---|---|
| 全球官网工作台 | `pages/Workbench` · `#/workbench` | 指标卡 + 待办 / 列表 |
| 全球官网需求管理 | `pages/DemandManage` · `#/demand` | 筛选区 + 表格 |
| 数据看板 | `pages/Dashboard` · `#/dashboard` | 指标卡 + VChart 图表 |
| 新建需求 - 全球派发 | `pages/NewGlobal` · `#/demand/new-global` | 整页表单 + 派发名单 |
| 新建需求 - 区域提交 | `pages/NewRegional` · `#/demand/new-regional` | 整页表单 + 附件上传 |
| 需求详情（全球派发） | `pages/T1Detail` · `#/demand/t1/:id` | 详情页 + 流程动态 + 意见反馈弹窗 |
| 需求详情（区域提交） | `pages/T2Detail` · `#/demand/t2/:id` | 详情页 + 驳回 / 补充资料 / 修改反馈 |
| 保持原样 | `pages/Placeholder` · `#/p/:key` | 占位页 |
> 具体路由见 `src/router/index.ts`。
## 可复用
- **派发名单** `components/SenderTable.vue`：自绘表格（非 a-table）。大区信息在最左列，用 `position: sticky` 随滚动锁定在表头下方；全表竖向 + 横向分割线（单元格只画左边线，合并单元格处竖线不断）；联系人为「—」的国家并入上一位负责人（`data/contacts.ts` 里补全联系人并标 `inherited`，表格联系人三列 rowspan）；大区总负责人姓名后带「全站」标签；区域负责人列宽自适应。
- 页面骨架：`FormPageShell` + `FormPageHead` + `PageSection`（锁顶页头 + 模块分区）、`DetailHead`、`KvGrid` / `KvItem`、`FlowTimeline`（流程动态）。
- 效果预览填写：`pages/T2Detail` 里点「确认并提交效果预览」弹出 `FormModal`（预览链接可增删 + 选填附件，校验未通过弹窗保持打开），不在页面内展开填写区；上线发布仍是页内展开表单。
- 意见反馈：`FormModal` + `FeedbackTable`（记录表，含类型 / 提交人 / 内容 / 附件 / 时间）。
- 附件：`AttachField`、`msc/MscAttachmentUpload`（未上传不显示表格，上传后出现批量下载）。
- 看板：`FilterGrid`、`KpiCards`、`StatusTag`、`LazyChart`（VChart 按需加载，未安装时显示占位）。
- 中英文：`i18n/`（`t()` 与 `<Tr>`；新增文案需在 `en-ui.ts` / `en-data.ts` 补英文）。
## 不要照抄
- 全球官网、大区、国家、站点、区域负责人等业务字段；`data/contacts.json`（联系人汇总，真实邮箱）、`data/seed.json`、`data/mock.ts` 的 mock 数据。用法 B 时一律重写。
- `store/` 里的需求流转状态机是该业务的流程，不是通用流程。
## 使用方式
- **展示现状**：运行 `centers/material-center/preview.sh`（复制本目录为工程 → `npm install` → 起 dev 服务，输出预览链接）。本目录是完整工程，`reference/` 与 `demo-CHANGELOG.md` 不会被复制。
- 用法 A：复制脚手架 → 覆盖 `src/` → **额外安装 `@visactor/vchart`** → 删除不需要的页面与菜单。
- 用法 B：只读页型与组件，不拷贝数据文件。想复用派发名单时读 `SenderTable.vue` 与 `contacts.ts`，换成新业务的数据。
- 路由默认 hash 模式，`.env` / `.env.embed` / `.env.history` 以脚手架为准。
- 质量门禁：`npm run gate`（token 检查 + 类型检查 + build）。
