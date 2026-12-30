# msc · CHANGELOG
## v1.4.1 · 2026-12-29
### 修复
- 脚手架仪表板与样机管理中心模板的 KPI 图标芯片圆角由写死 `10px` 改为 `calc(var(--border-radius-large) + 2px)`（同为 10px），脚手架 `npm run gate` 恢复通过；`msc-kpi-cards.md`、`msc-ai-scene.md` 示例同步。
- 样机管理中心模板 `BoardShell.vue`：两处写死 `8px` 圆角改为 `var(--border-radius-large)`；审批流程弹窗（内含表格）宽度 900 改为 1000 档。用法 A 覆盖进脚手架后 `npm run gate` 通过。
- README 的仓库地址改为 `HisenseUED/MSC`。
### 调整
- skill 目录名与 `SKILL.md` 的 `name` 统一为小写 `msc`（原 `pangea-msc-vue`），符合 Kiro 对 skill 名称的要求，可在 `/` 菜单中选用；内部路径引用同步更新。
- `SKILL.md` 的 description 精简到 1024 字符以内（Kiro 上限），触发词与开场提问规则保留。
## v1.4.0 · 2026-12-29
### 新增
- 结算中心：并入原 `msc-settlement-prototype` 的业务资料，新增 `centers/settlement-center/docs/`（产品口径、页面清单、三条主流程、设计原则与变量、运行条件）和 `screenshots/`（流程与 QA 截图）。
### 调整
- 对外发布前数据脱敏：素材中心派发名单、种子数据和参考原型里的联系人姓名、邮箱、预览站点地址改为虚构数据；样机管理中心的门店名称、门店编码、商家名称、责任人账号改为虚构数据（编码长度与格式不变）。
- 脚手架备选下载地址改为 `HisenseUED/pangea-design-skill`。
### 删除
- 素材中心 `reference/` 下的真实联系人汇总 Excel 不再随仓库发布。

## v1.3.1 · 2026-12-18
### 调整
- 素材中心模板同步到 demo v1.5：需求详情（区域提交）里「确认并提交效果预览」改为弹窗填写（链接可增删、附件选填），不再页内展开灰色填写区。
## v1.3.0 · 2026-12-18
### 新增
- 素材中心：新增 `centers/material-center/` 与模板「全球官网工作台」（来自 demo v1.4），含工作台、需求管理、数据看板、全球派发 / 区域提交两类新建页、两类详情页，以及派发名单（大区锁定左列、竖向分割线、「—」合并单元格、大区总负责人「全站」标签）。
- 素材中心模板补全为完整可运行工程（含 package.json、配置、脚本）和 `reference/` 参考资料；新增 `centers/material-center/preview.sh`，一键复制工程、安装依赖并起本地预览。
- SKILL.md 新增「素材中心特例」：PM 说做素材中心时，先展示现有全部页面并给出预览链接，PM 提出修改后再恢复两阶段门。
- 开场提问与分流规则增加「素材中心」选项；`centers/_index.md` 与 SKILL.md 中心清单同步。
版本号规则：`主版本.次版本.修订`。新的在上，历史条目不改写。

## v1.2.0 · 2026-12-10
### 新增
- 合并原安装版（`.kiro/skills/pangea-msc-vue`）的改动：表单 / 详情页模块分区组件 `PageSection`、整页标题栏锁顶外壳 `FormPageShell`，以及 `msc-board-page.md` 对应规范；SKILL.md「MSC 定制样式」表补上这两行。
- 样机管理中心模板新增 2 个独立审批页：认购任务审批、转销售审批（审批页外壳 `ApprovalShell` + 中间内容分区 `ApprovalSection`）。
- 样机管理中心模板新增：导入结果弹窗（成功 / 失败两态）、吊牌认购弹窗效果图 `PromoPreviewCard`、列表单元格统一省略工具 `withEllipsis`。
- 脚手架 `check-tokens.mjs` 支持文件内 `check-tokens: ignore-file` 豁免标记（仅限插画 / 营销效果图类组件）。
### 调整
- 样机管理中心模板同步到 demo v1.4（2026-12-09）：新建样机认购（发布范围筛选默认一行 + 展开、新品信息卡片默认收起、认购门店信息表 + 搜索、办事处替换分公司）、新建盘点任务字段、列表去掉物料组列等。`template.md`、中心 README、`centers/_index.md` 同步更新。
### 说明
- 仓库与安装目录合并为一份：仓库直接放在 `<工作区>/.kiro/skills/pangea-msc-vue/`。
- v1.1.0 的移动端内容此前未单独提交，随本版一起提交。

## v1.1.0 · 2026-11-20

### 新增
- 并入移动端（原 `pangea-msc-mobile`）：`mobile/GUIDE.md` 与其 references、脚手架。移动端目前只适用于结算中心。
- 结算中心移动端模板 `centers/settlement-center/templates/piso-mobile/`（PISO 资金返利在线，11 类页面）。
- 移动端脚手架新增 `npm run build:embed`，可交付单个 HTML。

### 调整
- 开场提问中，手机端只在结算中心可选；其他中心选手机端时告知暂不支持。

## v1.0.0 · 2026-11-20

基于原 `pangea-msc-vue` skill 的 PM 增强版。

### 新增
- 「第 0 步：PM 开场提问」：先问中心（订单中心 / 结算中心 / 样机管理中心 / 其他）、是否参考该中心的 demo 模板（基于它改 / 参考 / 不参考）、电脑端还是手机端。
- `centers/`：中心与模板总览，以及订单中心（3 个模板）、样机管理中心（1 个全量模板）、结算中心（暂无 Vue 模板，仅原型参考）。
- 需求文档新增「参考模板与页面映射」一节。

### 调整
- PM 场景默认交付单个 HTML（`build:embed`），交付前用 `file://` 实测。
