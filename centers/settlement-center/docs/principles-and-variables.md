> 并入说明：本文件原属 `msc-settlement-prototype` skill（已并入本 skill）。文中「skill / assets/templates/project-starter」等路径对应本目录的 `templates/piso-mobile/`，规范以 `../../mobile/GUIDE.md` 为准；截图在 `../screenshots/`。

# 原则与变量（设计 Token）

> Skill 的视觉事实源。颜色 / 字号 / 间距 / 圆角 / 高度**只用本文件定义的 `--m-*` 变量**，再映射给 Vant 的 `--van-*`。
> 来源：PISO 源码 `src/styles/tokens.css`，Figma Variables（fileKey `S8QYNfrcCBwMcjiuhUlJZT`，node `2537:10951`）+ 信天翁营销领域移动端规范（fileKey `AhOuZSKobKwRsFV09qdMDv`）。
> Figma Node ID 当前标「待回填」处，以源码实测值为准。

## 0. 使用原则

1. **单一事实源**：token 在 `src/styles/tokens.css` 一处定义；组件 / 页面不写字面色值、字号、间距。
2. **引入顺序**：`tokens.css` 必须在 `vant/lib/index.css` **之后**引入，`--van-*` 覆盖才生效。
3. **px 直写**：不引 rem / vw；本文件给出的像素值即最终值。
4. **移动端主色取 5 档**：`--m-primary = #22BBB3`，有意比 PC 的 primary-6 `#00AAA6` 浅一档。
5. **金额 / 负数 / 欠款 / 错误用场景红** `#FF3333`。
6. **语义色缺口**：成功 / 警告 / 信息 Figma 暂无，沿用 Pangea PC 语义色（C4 已确认）。

## 1. 品牌色

| 变量 | 值 | 用途 |
|---|---|---|
| `--m-primary` | `#22BBB3` | primary-5，移动端主色 |
| `--m-primary-active` | `#00AAA6` | primary-6，按下态 |
| `--m-primary-light` | `#E8FFFB` | primary-1，浅底 |
| `--m-primary-3` | `#90DDD9` | 描边按钮边框（信天翁 26:2291） |
| `--m-primary-soft` | `#ECF8F8` | 浅色按钮底（信天翁 26:2291） |
| `--m-primary-alpha-15` | `color-mix(--m-primary 15%, transparent)` | 独立按钮底（Figma 5350:5632） |

## 2. 语义色（沿用 Pangea PC；red 用 Figma 场景红）

| 变量 | 值 | 变量 | 值 |
|---|---|---|---|
| `--m-danger` | `#FF3333` | `--m-danger-light` | `#FFECE8` |
| `--m-success` | `#00B42A` | `--m-success-light` | `#E8FFEA` |
| `--m-warning` | `#FF7D00` | `--m-warning-light` | `#FFF7E8` |
| `--m-info` | `#165DFF` | `--m-info-light` | `#E8F3FF` |

通知栏（信天翁 198:5223，底 / 字）：

| 类型 | 底 | 字 |
|---|---|---|
| warning | `#FFF3E8` | `#FF7D00` |
| success | `#ECF8F8` | `#22BBB3` |
| danger | `#FFF2F0` | `#F83A3A` |
| info | `#EDF6FF` | `#1890FF` |

## 3. 文字色

| 变量 | 值 | 用途 |
|---|---|---|
| `--m-text-1` | `#1D2129` | 主文字 / 标题 |
| `--m-text-2` | `#4E5969` | 次文字 |
| `--m-text-3` | `#86909C` | 辅助 / 占位 |
| `--m-text-4` | `#C9CDD4` | gray-4，禁用 |

## 4. 背景与线

| 变量 | 值 | 用途 |
|---|---|---|
| `--m-bg-page` | `#F2F3F5` | gray-2，页面底色 |
| `--m-bg-card` | `#FFFFFF` | 卡片底 |
| `--m-fill-1` | `#F7F8FA` | 卡片内分组底 |
| `--m-border` | `#E5E6EB` | border-2，分割线 |

## 5. 字号 / 行高（Figma 文字样式档位）

| 变量 | 值 | 行高 | 用途 |
|---|---|---|---|
| `--m-font-10` / `--m-lh-10` | 10px / 14px | | 描边小标签 |
| `--m-font-12` / `--m-lh-12` | 12px / 18px | | 辅助文字 |
| `--m-font-14` / `--m-lh-14` | 14px / 20px | | 正文（默认） |
| `--m-font-16` / `--m-lh-16` | 16px / 22px | | 强调 / 按钮 |
| `--m-font-18` / `--m-lh-18` | 18px / 26px | | 导航标题、金额整数 |

字重：`--m-weight-regular: 400`、`--m-weight-medium: 500`。字体 `--m-font-family: 'PingFang SC', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Microsoft YaHei', sans-serif`。

## 6. 间距 / 圆角 / 尺寸

| 变量 | 值 | 用途 |
|---|---|---|
| `--m-page-gutter` | 12px | 页面内左右边距 |
| `--m-section-gap` | 20px | 区块之间 |
| `--m-block-gap` | 8px | 区块内（标题↔卡片、卡片↔卡片） |
| `--m-card-padding` | 12px | 卡片内边距 |
| `--m-radius-card` | 12px | 所有卡片圆角 |
| `--m-radius-ctrl` | 4px | 按钮 / tag / 输入框 |
| `--m-radius-pill` | 999px | 按钮一律胶囊（26:2291） |
| `--m-radius-toast` | 12px | 轻提示 |
| `--m-radius-dialog` | 16px | 对话框 |
| `--m-dialog-width` | 303px | 对话框宽 |
| `--m-navbar-height` | 44px | 导航栏 |
| `--m-btn-height` | 44px | 按钮 |
| `--m-touch-min` | 44px | 最小触控区 |

## 7. 浮层（信天翁移动端规范）

| 变量 | 值 | 用途 |
|---|---|---|
| `--m-mask` | `rgba(0,0,0,0.65)` | 遮罩（62:3368） |
| `--m-toast-bg` | `rgba(29,33,41,0.7)` | 轻提示底 text-1@70%（63:3111） |

## 8. 映射到 Vant 4（`--van-*`）

token 定义后映射给 Vant，组件原生样式即跟随设计系统。关键映射（完整见源码 tokens.css）：

- 主色 / 语义：`--van-primary-color` ← `--m-primary`；success/danger/warning 同理。
- 文字：`--van-text-color` ← `--m-text-1`，`--van-text-color-2` ← `--m-text-3`。
- 背景：`--van-background` ← `--m-bg-page`，`--van-background-2` ← `--m-bg-card`。
- 分割线：`--van-border-color` ← `--m-border`。
- **按钮**（信天翁 26:2291，全部胶囊）：`--van-button-radius`/`round-radius` ← `--m-radius-pill`；large 44/16、normal 40/16、small 32/12、mini 28/12；默认按钮底 = 页面灰 `--m-bg-page`（避免白按钮糊在白卡上）；plain 透明底；disabled opacity 0.4。
- **轻提示**（63:3111）：底 `--m-toast-bg`，圆角 12，字 14/20，max-width 272，min-height 84。
- **对话框**（72:1595）：宽 303，圆角 16，标题 16/22 Medium，正文 14/20，round 按钮高 40。
- **遮罩**（62:3368）：`--van-overlay-background` ← `--m-mask`。
- **表单项**（field-input 204:1333）：行高 48（14+20+14），左右 12，label 14 Medium 黑，值 14 右对齐，占位 text-3，必填星 `#F83A3A`。
- **其它**：checkbox/radio 18；tag 圆角 4；popup round 12；dropdown menu 高 44、标题 14、无阴影。

## 9. 关键约定（易错点）

- 金额一律用 `MAmount`，不手拼 `¥` + toFixed；资金类卡片金额 `tone="danger"` 红。
- 状态一律颜色 + 文字双通道，不用纯色点。
- 按钮 / 可点区高 ≥ 44（文字按钮 ≥ 32 且间距足够）。
- 双按钮左次右主：次要 `type="primary" plain`（描边），主操作 `type="primary"`，一组最多 1 个 primary。
- 不写 hover；按压态用 `:active`。
- 320 宽长文本：标题 `ellipsis`，键值网格 2 列，日期附注换行。
- 全局覆盖样式写 `vant-overrides.css`（非 scoped），不在页面里改 toast / dialog 样式。
