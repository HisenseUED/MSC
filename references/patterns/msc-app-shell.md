---
name: msc-app-shell
description: "MSC 定制：整页自带应用外壳变体（灰底 header + 灰底左菜单 + 白底 tab-bar + page-header），区别于复用全局 Layout 的常规页面。用于需要完整平台外壳的独立整页、顶部页签多开、页签/导航选中态 primary-6、24 栅格响应式表单区等。"
user-invocable: false
---

# MSC 整页外壳变体（通用样式升级）

**默认仍用全局 Layout（`GlobalLayout.vue`）承载页面**（见 [project-structure.md](../overview/project-structure.md)）。本文件是一种**外壳变体**：当设计稿是一套**完整的独立平台外壳**（自带 header + 侧菜单 + 可多开页签），且与全局 Layout 形态不一致时，才做成整页自带外壳。选用前先确认确实需要独立外壳，不要无故绕开全局 Layout。

## 1. 底色分层（本变体的核心特征）

- **顶部 header 栏 + 左侧菜单栏：灰底 `--color-fill-2`（#F2F3F5）**
- **顶部页签 tab-bar + 下方内容区：白底 `#FFF`**
- 去掉区块之间的分隔描边：header 无底边、menu 无右边、tab-bar 无底边（靠底色差异区隔，不画线）

## 2. 各区尺寸

| 区域 | 规范 |
|---|---|
| header | 高 **48px**，灰底 fill-2，无底边框；左 padding 16，右 padding 20，右侧元素 gap 12 |
| 左侧 menu | 宽 **200px**，灰底 fill-2，无右边框；item `padding 6px 8px` / `radius 4` / 字 13·22 |
| tab-bar | 高 **32px**，白底，无底边框；单个 tab 高 24 / `padding 0 8` / radius 4 |
| page-header | `padding 12px 16px`，底部 1px `--color-border-2`；标题 16·600·24（"主标题"距上下 12、左右 16） |
| content | padding 24，白底 |

## 3. 选中态一律用主色 primary-6

- **左侧菜单选中项**：白底 + `font-weight:500` + **文字色 `rgb(var(--primary-6))`（#00AAA6）**
- **顶部页签选中项**：底 `--color-fill-2` + **文字 + 关闭图标都 `primary-6`**
- 这是本变体与标准 Layout 菜单（侧边选中用 `primary-7`）的差异点，选中态统一落到 `primary-6`。

## 4. 页内表单区用 24 栅格响应式（不写死列宽）

外壳内的表单分组用 `a-row :gutter="24"` + `a-col` 24 栅格响应式，**不要用固定像素的 CSS Grid**（固定列在容差临界会掉列并冒滚动条）。统一占位配方（与 [design.md 3.2](../design.md#32-响应式适配) 一致，字段更密时可用下方更细的档位）：

```ts
// 常规字段：窄屏1列 / 平板2列 / 桌面3列（跟随 design.md 3.2 标准配方）
const colSpan = { xs: 24, sm: 12, md: 8, lg: 8, xl: 6, xxl: 4 }
```

```vue
<a-row :gutter="24">
  <a-col v-bind="colSpan"><a-form-item .../></a-col>
  <a-col v-bind="colSpan"><a-form-item .../></a-col>
  <!-- textarea 等整行字段固定占满 -->
  <a-col :span="24"><a-form-item label="描述说明"><a-textarea .../></a-form-item></a-col>
</a-row>
```

- `.arco-form-item` 行间距 `margin-bottom: 20px`，整组最后一行清零。

## 5. 其它细节

- logo 文字：按品牌字体，色随设计稿（示例 Hi Hub 用 `#22BBB3` ≈ `primary-5`）。
- 顶部搜索框、通知铃铛等图标按钮：圆角按钮 32×32、边框 `--color-border-3`、hover 边框 `--color-border-4`。
- 菜单右侧折叠按钮沿用 MSC 定版：无边框、底 `--color-fill-2`、hover 底 `--color-fill-3` + 箭头主色。
