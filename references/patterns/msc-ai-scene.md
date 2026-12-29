---
name: msc-ai-scene
description: "MSC 定制：AI 场景视觉（AI 渐变主按钮/入口卡、AI 紫序号徽标、加载动画配色）与命中/降级状态 tag（success/warning 胶囊）。用于 AI 生成按钮、AI 加载动画、序号徽标、命中/未命中标签、降级/拦截提示等跨页复用的 AI 场景样式。"
user-invocable: false
---

# MSC AI 场景视觉 + 状态 Tag（通用样式升级）

本文件是 MSC 定制版新增的一组**通用样式升级**：凡涉及「AI 生成 / AI 分析 / 命中态」的界面元素，都按此取色与排版，避免回到 Arco 默认观感。**只含可跨页复用的通用规则，不含任何具体业务语义。**

所有色值都能映射到 [design-tokens.md](../theme/design-tokens.md) 的既有变量（AI 紫 = `bluepurple` 色系、命中绿 = `success`、降级橙 = `warning`、青绿 = `primary`/`cyan`），**不要硬编码新 hex**；下文给出 hex 仅为对照。

## 1. AI 场景色速查

| 用途 | 取值（变量优先） | 对照 hex |
|---|---|---|
| AI 主按钮 / AI 入口卡（实心渐变底） | 横向渐变 青绿→蓝 | `linear-gradient(to left, #33D1C9 0%, #6D91FF 100%)` |
| AI 浅色底（入口卡 / 加载卡背景） | 同向渐变降透明度 | `linear-gradient(to left, rgba(51,209,201,.1) 0%, rgba(109,177,255,.1) 100%)` |
| AI 紫（序号徽标底 / 浅） | `rgb(var(--bluepurple-1))` | `#F2E8FF` |
| AI 紫（序号数字 / 主） | `rgb(var(--bluepurple-6))` | `#814EFF` |
| AI 紫（深 / 点击） | `rgb(var(--bluepurple-7))` | `#5930D2` |
| 加载进度条渐变 | 紫→蓝 | `linear-gradient(90deg, #814EFF 0%, #4080FF 100%)` |

> ⚠️ AI 渐变是**出厂定版**的青绿→蓝横向渐变（`to left`，即视觉上蓝在左、青绿在右）。AI 主按钮/入口卡一律用它，不要换成纯色主色按钮。

## 2. AI 主按钮（AI 生成入口）

渐变底 + 白字 + 可带 spark 图标；中尺寸 32px / 小尺寸 28px。

```css
.ai-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 5px 16px; height: 32px;     /* 中尺寸；小尺寸 28px/padding 0 12px */
  border: none; border-radius: 4px; cursor: pointer;
  background: linear-gradient(to left, #33d1c9 0%, #6d91ff 100%);
  color: #fff; font-size: 14px; line-height: 22px;
}
.ai-btn__icon { width: 14px; height: 14px; display: block; }  /* sparkle 图标 */
```

AI 入口卡（空态引导容器）：浅渐变底、**无边框**、`radius 8` `padding 12`，内部放 `.ai-btn` + 一行灰字提示。

```css
.ai-entry-box {
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  padding: 12px; border-radius: 8px;
  background: linear-gradient(to left, rgba(51,209,201,.1) 0%, rgba(109,177,255,.1) 100%);
}
```

## 3. 序号徽标（AI 紫方块）

列表项左侧的序号用 AI 紫圆角方块，区别于普通灰序号。

```css
.ai-no {
  flex: none; box-sizing: border-box;
  width: 20px; height: 20px;            /* 定版 20×20 */
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 6px;
  background: rgb(var(--bluepurple-1)); /* #F2E8FF */
  color: rgb(var(--bluepurple-6));      /* #814EFF */
  font-size: 12px; font-weight: 500; line-height: 1;
}
```

## 4. AI 加载动画（生成中占位）

统一样式：居中卡片（宽 400）+ 浅 AI 渐变底 + spark 脉冲图标 + 多步文字淡入 + indeterminate 渐变进度条。放在可滚动容器里时父层用 `flex` 垂直居中、`overflow:hidden`（不要出现滚动条）。

要点数值：卡片 `radius 12` `padding 40px 24px`、spark `30×30` 脉冲缩放动画、步骤文字色 `primary-6`、进度条 `height 4` 圆角 99、内条渐变 `#814EFF→#4080FF` 左右往返动画。

```css
.gen-loading { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }
.gen-loading__card {
  width: 400px; max-width: 100%; display: flex; flex-direction: column; align-items: center; gap: 20px;
  padding: 40px 24px; border-radius: 12px;
  background: linear-gradient(to left, rgba(51,209,201,.1) 0%, rgba(109,177,255,.1) 100%);
}
.gen-loading__bar { position: relative; width: 280px; height: 4px; border-radius: 99px; background: var(--color-fill-2); overflow: hidden; }
.gen-loading__bar-inner { position: absolute; top: 0; width: 40%; height: 100%; border-radius: 99px; background: linear-gradient(90deg,#814eff,#4080ff); animation: gen-bar-slide 1.4s ease-in-out infinite; }
@keyframes gen-bar-slide { 0%{left:-40%} 100%{left:100%} }
```

## 5. 命中 / 未命中 / 降级 状态 Tag（胶囊）

AI 结果的命中态用**胶囊 tag**，颜色走语义色，必须「图标 + 文字」双通道（见 [design.md 2.3](../design.md#23-状态不只靠颜色传达)）：

| 状态 | 底 / 字 | 变量 | 图标 |
|---|---|---|---|
| 命中 | `success-1` / `success-6` | `#E8FFEA` / `#00B42A` | `check-circle-fill` |
| 未命中 / 降级 | `warning-1` / `warning-6` | `#FFF7E8` / `#FF7D00` | `exclamation-circle-fill` |

```css
.hit-tag {
  flex: none; display: inline-flex; align-items: center; gap: 4px;
  height: 20px; padding: 0 8px; border-radius: calc(var(--border-radius-large) + 2px); /* 10px，高度一半成胶囊 */
  font-size: 11px; line-height: 1; white-space: nowrap;
}
.hit-tag.is-hit  { background: var(--color-success-1, #e8ffea); color: var(--color-success-6, #00b42a); }
.hit-tag.is-miss { background: var(--color-warning-1, #fff7e8); color: var(--color-warning-6, #ff7d00); }
.hit-tag__icon { font-size: 12px; }
```

命中计数行同理：未命中数量 > 0 时数字用 `warning-6`，命中数量用 `color-text-1`。

## 6. 降级 / 拦截提示：用 Alert 组件，不用 toast

AI 置信度降级 / 拦截这类**页内持久提示**，用 Pangea `a-alert`（`type="warning"` 降级 / `type="error"` 拦截），**不要用 `Message` 瞬时 toast**（toast 一闪而过，承载不了需人工处置的信息）。与 [design.md 2.4 Alert 一句话结论](../design.md#24-单组件选型速查)一致。

```vue
<a-alert type="warning" title="降级生成">未识别到明确要素，已使用回退结果，缺失项需人工补全。</a-alert>
```
