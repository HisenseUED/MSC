# 页面骨架与布局

## 1. 层级

```
#app (height:100%)
└─ MobileShell        src/layouts/MobileShell.vue
   └─ <router-view>
      └─ MPage        src/components/msc/MPage.vue
         ├─ MNavBar   标题栏
         ├─ #sticky   吸顶区（可选）
         ├─ <main>    唯一滚动区
         └─ #footer   底部操作区（可选，通常放 MFooterBar）
```

## 2. MobileShell

- `height: 100dvh`（回退 `100vh`）、`overflow:hidden`、背景 `--m-bg-page`。
- **`transform: translateZ(0)`**：让内部 `position:fixed` 的弹层（van-popup、action-sheet、dropdown-item）以外壳为定位容器。
- `@media (min-width: 500px)`：`max-width: 375px` 居中 + 外阴影，桌面浏览器里模拟手机屏；真机（< 500）铺满。
- 页面外的桌面底色在 `base.css` 的 `body` 上（`#dfe2e7`）。

## 3. MNavBar（Figma navbar-titie 2537:10952）

- 状态栏由系统绘制，H5 不画；顶部 `padding-top: env(safe-area-inset-top)`（需 `index.html` 的 `viewport-fit=cover`）。
- 标题栏 44 高、白底；返回按钮 44×44 触控区、内含 28 图标，左 8（图标视觉左 16）。
- 标题 18/26 Medium 居中，`max-width:60%` 省略。
- `#right` 插槽：放 `van-button size="small" plain`（操作）或图标按钮；右边距 12。
- 返回逻辑：有 `backTo` 用 `router.replace(backTo)`；否则有历史则 `back()`，无历史回首页。结果页用 `back-to` 防止返回到已提交的表单。

## 4. 内容区

- `MPage` 默认 `padded`：`padding: 8 8 20`，`display:flex; flex-direction:column; gap:20`。
- 直接子元素是「区块」：`MSummaryCard`、`MSection`、按钮行等；区块之间 20。
- `MSection` 内部：标题行（左右 12）+ 卡片，间距 8；卡片之间也是 8（`van-list` 需自己加 `display:flex; gap:8`）。
- 只有 main 滚动。不要在页面根上写 `height:100vh` / `overflow:auto`。

## 5. 吸顶区 `#sticky`

- 放 `van-dropdown-menu`、`van-search`。白底，顶部 1px 分割线与导航栏分开。
- dropdown 弹出层会相对 MobileShell 定位，宽度跟随外壳。

## 6. 底部操作区 `MFooterBar`（Figma CTA 2537:11034）

| variant | 外观 | 场景 |
|---|---|---|
| `plain` | 透明底，`padding: 16 16 (4 + safe-bottom)` | 收银台、结果页（Figma 原样） |
| `bar`（默认） | 透明底、无描边（与页面灰底一体），`padding: 8 16 (8 + safe-bottom)` | 录入页、勾选结算页 |

- 按钮 44 高、圆角 4、16/22 Medium，多个按钮等分（`flex:1`，最小 96）。
- `#summary` 插槽：左侧放「已选 N 条 · 合计」+ `MAmount size="lg"`，按钮区自动收缩到内容宽。
- 一栏最多 1 个 `type="primary"`；次要用 `plain`。

## 7. 宽度适配（直接写 px）

- 设计稿 375；必须在 320 / 375 / 414 下无横向滚动、无文字截断错误。
- 卡片宽度全部流式（`width:100%` / grid `minmax(0,1fr)`）；**不要写死 359、335 这类 Figma 绝对宽度**。
- 网格：键值 2 列；只有值都很短（是/否、T+0、3%）才 3 列；宫格 2 列。
- 长标题 `ellipsis`；日期类附注（「4 天后到期」）单独一行。
