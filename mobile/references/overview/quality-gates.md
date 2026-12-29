# 质量门禁（阶段二交付前逐项过）

| # | 门禁 | 检查方法 | 通过标准 |
|---|---|---|---|
| G0 | 需求文档已确认 | 对话记录 | 用户看到文档后明确肯定 |
| G1 | 类型检查 | `npm run typecheck` | 0 错误。**Vite dev 不做类型检查**，模板里的 TS 注解、错误 props 会让页面白屏 |
| G2 | 构建 | `npx vite build` | 成功 |
| G3 | 三宽度 | `scripts/shots.sh`（320 / 375 / 414） | 无横向滚动、无元素溢出卡片、文字截断合理 |
| G4 | 关键流程 | `scripts/flow-example.mjs` 改写成本项目流程 | 每步断言通过，控制台无 error / 未捕获异常 |
| G5 | Token | `grep -rnE '#[0-9a-fA-F]{6}' src --include='*.vue'` | `.vue` 内无硬编码色值（SVG 资源除外） |
| G6 | 组件 | 人工过一遍 | 金额用 MAmount、状态用 MTag light、下拉用底部弹层、无 hover 交互 |
| G7 | 触控 | 人工 / 截图量 | 按钮、可点行 ≥ 44 高；文字按钮 ≥ 32 且相邻间距 ≥ 16 |
| G8 | 状态 | 人工 | 列表有空态；提交有 loading / 成功提示；危险操作二次确认；校验失败给出具体原因 |
| G9 | 安全区 | 代码检查 | 导航栏用 safe-area-top，底部栏用 safe-area-bottom；`index.html` 含 `viewport-fit=cover` |
| G11 | 反馈统一 | `grep -rnE "show(Toast|SuccessToast|FailToast|LoadingToast|Dialog|ConfirmDialog)" src/pages` | 0 结果；按钮无 `<van-button plain @click`（次按钮必须 `type="primary" plain`） |
| G12 | 卡片圆角 / 页边距 | `grep -rnE "border-radius: ?(8|10)px" src/pages`；人工看截图 | 卡片一律 `var(--m-radius-card)`（12）；页面左右边距一律 `--m-page-gutter`（12），不在页面里另写 padding 凑边距 |
| G13 | 图标 | `grep -rn "van-icon\|<van-.*icon=" src` | 新代码图标只来自 Arco 图标库或 Figma 导出 SVG；不用 `van-icon` / Vant 的 `icon` 属性（旧代码迁移中的除外，需登记） |
| G10 | 弹层 | 桌面预览 | popup / action-sheet / dropdown 宽度跟随 375 外壳（未 teleport 到 body） |

## 截图脚本 `scripts/shots.sh`

```bash
scripts/shots.sh docs/figma-fidelity http://localhost:5173 fund /fund 1200
# → docs/figma-fidelity/qa-fund.png（320 / 375 / 414 并排）
```

**为什么不用 `--window-size=375,812` 直接截**：headless Chrome 窗口最小 500px，视口实际是 500，会触发桌面 375 居中规则，截出来左右错位、右侧被裁。iframe 才能拿到真实窄视口。414 一栏偶尔因懒加载未渲染完是空白，加大 `--virtual-time-budget` 或单独重截。

## 流程脚本 `scripts/flow-example.mjs`

- 启动 headless Chrome（`--remote-debugging-port`），Node 24 自带 `WebSocket` 直连 CDP，无需装 puppeteer。
- `Emulation.setDeviceMetricsOverride({ width: 375, height: 812, mobile: true })` 拿到真实移动视口。
- 工具函数：`ev(js)` 求值、`clickText(selector, 文本)` 点击、`shot(name)` 截图；收集 `Runtime.exceptionThrown` 和 console error。
- 输入框赋值后要 `dispatchEvent(new Event('input'))` 才能触发 v-model。
- 运行：`BASE=http://localhost:5173 OUT=docs/figma-fidelity node scripts/flow-example.mjs`。

## 反馈组件脚本 `scripts/feedback-example.mjs`

逐个触发轻提示 / 确认框 / 富内容对话框 / 加载提示，输出每个组件的实测 `宽 高 圆角 padding 字号 颜色` 并截图，对照 feedback-and-buttons.md 的数值表。用法同 flow-example。

## 截图归档

截图存工程 `docs/figma-fidelity/`；与 Figma 做像素比对时，按工作区 figma-workflow 规则启用 `figma-pixel-perfect-restore`。

## 上线前自查（已踩坑）
- `grep -rn 'title-class="{' src` 必须 0 命中：`van-dropdown-item` 的 `title-class` 传对象字面量 + `:options` 会递归更新卡死页面（详见 components.md · MFilterBar 避坑）。
- 用生产构建验证：`npm run build && npx vite preview`，逐页打开带筛选栏的页面，确认控制台无 `Maximum recursive updates`。
