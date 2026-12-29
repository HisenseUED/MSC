# 结算中心

## 现状

PC 端暂无符合本 skill 技术栈的 Vue 模板；**移动端有 1 个模板**（见下）。现有产物：

| 产物 | 形态 | 位置 | 说明 |
|---|---|---|---|
| PISO 资金返利 PC 原型 | Axure 导出 HTML | `UX file/MSC-结算中心/piso-prototype/` | 约 30 个页面（钱包、清账、转款、铺借额度、银联商户号等），可当业务与字段参考，不是本 skill 的代码模板 |
| PISO 资金返利 移动端 H5 | Vite + Vue 3 + Vant 4 | [templates/piso-mobile/](templates/piso-mobile/template.md) | 已并入本 skill，规范见 [mobile/GUIDE.md](../../mobile/GUIDE.md) |

## 开场时怎么处理

- PM 选结算中心 + 电脑端：说明暂无代码模板，可以参考原型里的页面与字段；走通用页面模板流程，需求文档里写明参考的原型页面。
- PM 选结算中心 + 手机：读 [mobile/GUIDE.md](../../mobile/GUIDE.md) 和 `templates/piso-mobile/template.md`，按 A/B/C 询问是否参考该模板。
- 后续把 piso 页面用本技术栈重做后，在此补模板卡片并更新 `../_index.md`。

## 业务资料（并入自原 msc-settlement-prototype）
- [docs/product-context.md](docs/product-context.md)：业务口径事实源（名词、规则、状态）。
- [docs/pages.md](docs/pages.md)、[docs/flows.md](docs/flows.md)：页面清单与三条主流程。
- [docs/principles-and-variables.md](docs/principles-and-variables.md)、[docs/run-conditions.md](docs/run-conditions.md)：设计原则与变量、运行条件。
- [screenshots/](screenshots/README.md)：流程与 QA 截图。
