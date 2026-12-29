---
name: msc-drawer-overrides
description: "MSC 定制：右侧滑出抽屉（a-drawer）的容器样式覆盖与踩坑约定。用于抽屉 header/body/footer 高度与内边距、去根容器滚动条、非 scoped 覆盖写法、宽度、分步抽屉内容区等。"
user-invocable: false
---

# MSC 抽屉容器覆盖（通用样式升级）

对 `a-drawer` 作为「中等体量录入 / 分步流程」容器时的**定版覆盖**。适用于任何右侧滑出抽屉，不含具体业务语义。容器选择（对话框/抽屉/表单页）仍先走 [design.md 1.1](../design.md#11-表单承载容器决策路径)。

## 1. 定版尺寸

| 区域 | 规范 |
|---|---|
| 抽屉宽度 | 720（分步/较多内容）；轻量可 520；含 8 列以上表格或「表单 + 预览」并排时可放宽到 960（交付说明里写明偏离） |
| header | 高 **48px**，左右 padding **20px**，底部 1px `--color-border-2` |
| body | padding **20px**；需要去滚动条时见下方第 3 点 |
| footer | 高 **64px**，左右 padding **20px**，顶部 1px `--color-border-2`，按钮右对齐 gap 8 |
| header 与 body | 是**两个独立 div**（header 用 `#header` 具名插槽，不与 body 混在一起） |

## 2. 覆盖必须写在「非 scoped」样式块（关键踩坑）

抽屉通过 `class="xxx-drawer"` 把类挂到 `a-drawer` 上，但该类最终落在 **teleport 出去的 `.arco-drawer-container`** 上，**不带 scoped 的 `data-v` 属性** —— 所以 scoped 块里的 `:deep()` 覆盖不到。必须用一个**非 scoped** `<style>` 块，以 `.arco-drawer-container.xxx-drawer` 复合选择器精确命中：

```vue
<style lang="less">   /* 注意：没有 scoped */
.arco-drawer-container.xxx-drawer .arco-drawer-header {
  height: 48px; padding: 0 20px; margin: 0;
  border-bottom: 1px solid var(--color-border-2, #e5e6eb);
}
.arco-drawer-container.xxx-drawer .arco-drawer-body { padding: 20px; overflow-y: auto; }
.arco-drawer-container.xxx-drawer .arco-drawer-footer {
  height: 64px; padding: 0 20px; margin: 0;
  border-top: 1px solid var(--color-border-2, #e5e6eb);
}
</style>
```

## 3. 去掉多余滚动条：只让 body 滚

默认 `a-drawer` 根容器可能自带一层滚动。要「右侧不出现双滚动条」：把根容器 overflow 关掉，滚动交给内部 `.arco-drawer-body`。

```less
.arco-drawer-container.xxx-drawer .arco-drawer,
.arco-drawer-container.xxx-drawer .arco-drawer-content { overflow: hidden; }
```

若希望滚动条贴右边缘、内容又不贴着滚动条：`.arco-drawer-body` 右 padding 置 0，内部内容容器自己补 20px 右留白。

## 4. 全宽子元素防横向溢出：必须 border-box

抽屉内 `width:100%` 且带 1px 边框的块（上传区、卡片等），**必须 `box-sizing: border-box`**，否则 `100% + 左右各 1px` 会多出 2px 横向溢出，触发 body 出现一条横向滚动条。

```css
.full-width-box { box-sizing: border-box; width: 100%; border: 1px solid var(--color-border-2); }
```

## 5. 分步抽屉的「生成中 / 加载」内容区垂直居中

抽屉内分步（如「填写 → 处理中 → 结果」），处理中那步要让加载动画垂直居中且不出滚动条：给 body 在该状态下加 `display:flex; flex-direction:column; overflow:hidden`，加载块 `flex:1` 撑满居中（加载块样式见 [msc-ai-scene.md 第 4 点](msc-ai-scene.md#4-ai-加载动画生成中占位)）。

## 6. 抽屉内确认类弹窗仍守 400 档

抽屉里弹出的「取消确认 / 覆盖确认」等用 `Modal.confirm`（simple 模式）固定 400，不传 `width`；如需用 `modal-class` 再锁宽，用复合选择器 `.arco-modal.xxx-confirm-modal { box-sizing: border-box; width: 400px; }`（同样 border-box，理由见 [design.md 1.2](../design.md#12-对话框宽度档位硬约束)）。

## 7. 关闭按钮

抽屉 header 右上角关闭按钮：16×16，颜色 `--color-fill-5`（`#4E5969`），hover 转 `--color-text-1`；用设计稿的 `tips/close` X 字形（内联 SVG `fill="currentColor"` 继承 `color`，方便 hover 变色）。
