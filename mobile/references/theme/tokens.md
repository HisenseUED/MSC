# 设计 Token · MSC 移动端

来源：Figma Variables（fileKey `S8QYNfrcCBwMcjiuhUlJZT`，节点 `2537:10951` 聚合支付）。命名沿用 Pangea / Arco，前缀 `--m-`。实现文件：`templates/project-starter/src/styles/tokens.css`。

## 1. 颜色

| 变量 | 值 | Figma 来源 | 用途 |
|---|---|---|---|
| `--m-primary` | `#22BBB3` | 主色 Primary/primary-5 | 主按钮、链接、选中态、描边 tag。**移动端有意取 5 档**，不要改成 PC 的 `#00AAA6` |
| `--m-primary-active` | `#00AAA6` | primary-6 | 按压态 |
| `--m-primary-light` | `#E8FFFB` | primary-1 | 主色浅底 tag |
| `--m-primary-3` | `#90DDD9` | 信天翁按钮 26:2291 | 描边次按钮边框 |
| `--m-primary-soft` | `#ECF8F8` | 信天翁按钮 26:2291 | 浅色按钮底 |
| `--m-mask` | `rgba(0,0,0,.65)` | 信天翁遮罩 62:3368 | 所有浮层遮罩 |
| `--m-toast-bg` | `rgba(29,33,41,.7)` | 信天翁轻提示 63:3111 | 轻提示底 |
| `--m-danger` | `#FF3333` | 场景 color/red | 价格（无符号 / 带「+」）、错误、危险操作；带「-」的价格用 text-1 黑；金额不用绿 / 品牌色 |
| `--m-danger-light` | `#FFECE8` | — | 危险浅底（警示条、tag） |
| `--m-success` / `-light` | `#00B42A` / `#E8FFEA` | Pangea 语义色 | 成功、启用 |
| `--m-warning` / `-light` | `#FF7D00` / `#FFF7E8` | Pangea 语义色 | 即将到期、未签约、提示 |
| `--m-info` / `-light` | `#165DFF` / `#E8F3FF` | Pangea 语义色 | 审核中、处理中 |
| `--m-text-1` | `#1D2129` | color-text-1 | 正文、标题 |
| `--m-text-2` | `#4E5969` | color-text-2 | 次要正文、表单 label |
| `--m-text-3` | `#86909C` | color-text-3 / gray-6 | 辅助说明、字段 label、时间 |
| `--m-text-4` | `#C9CDD4` | gray-4 | 占位、禁用 |
| `--m-bg-page` | `#F2F3F5` | gray-2 | 页面底色 |
| `--m-bg-card` | `#FFFFFF` | color-background-white | 卡片、导航栏 |
| `--m-fill-1` | `#F7F8FA` | color-fill-1 | 卡片内的键值网格、宫格底 |
| `--m-border` | `#E5E6EB` | color-border-2 | 分割线、描边按钮 |

语义色（success / warning / info）Figma 暂无，沿用 Pangea PC 语义色；Figma 补齐后以 Figma 为准并更新本表。

## 2. 文字

| 档位 | 变量 | 用途 |
|---|---|---|
| 10 / 14 Medium | `--m-font-10` / `--m-lh-10` | 描边 tag（Figma 10/CN-Bold，实际字重 500） |
| 12 / 18 | `--m-font-12` / `--m-lh-12` | 说明、字段 label、状态 tag、金额符号与小数 |
| 14 / 20 | `--m-font-14` / `--m-lh-14` | 正文、表单、列表项、文字按钮 |
| 16 / 22 Medium | `--m-font-16` / `--m-lh-16` | 区块标题、卡片主标题、主按钮 |
| 18 / 26 Medium | `--m-font-18` / `--m-lh-18` | 导航标题、金额整数（md 档） |

字体 `PingFang SC` 回退 `-apple-system, BlinkMacSystemFont, "Helvetica Neue", "Microsoft YaHei"`。数字加 `.m-num`（`tabular-nums`）。

## 3. 金额档位（`MAmount`）

| size | 符号 / 整数 / 小数 | Figma | 场景 |
|---|---|---|---|
| `sm` | 14 / 14 / 14 | — | 键值网格里的金额 |
| `md` | 12 / 18 / 12 | 2537:10983 | 行内金额、宫格金额、列表金额 |
| `lg` | 14 / 20 / 14 | 2537:11008 支付金额 | 合计、底部栏合计 |
| `xl` | 22 / 32 / 22 | 2537:10959 在线支付 | 页头汇总 |

## 4. 间距 / 圆角 / 尺寸

| 变量 | 值 | 说明 |
|---|---|---|
| `--m-page-gutter` | **12** | 内容区左右 / 上边距（规范：页面内左右边距统一 12） |
| `--m-section-gap` | 20 | 区块之间 |
| `--m-block-gap` | 8 | 区块标题与卡片、卡片与卡片 |
| `--m-card-padding` | 12 | 卡片内边距；卡片内部元素间距也用 12 |
| `--m-radius-card` | **12** | 所有卡片、汇总卡、cell-group（规范：卡片圆角统一 12） |
| `--m-radius-ctrl` | 4 | tag、输入框、键值网格 |
| `--m-radius-pill` | 999 | **所有按钮** |
| `--m-radius-toast` / `--m-radius-dialog` | 12 / 16 | 轻提示 / 对话框 |
| `--m-dialog-width` | 303 | 对话框宽 |
| `--m-navbar-height` | 44 | 标题栏（不含安全区） |
| `--m-btn-height` | 44 | 底部 CTA 按钮（页面内默认按钮 40） |
| `--m-touch-min` | 44 | 最小触控区 |

## 5. 映射到 Vant 4

在 `:root` 中用 `--van-*` 覆盖，**必须在 `import 'vant/lib/index.css'` 之后引入 tokens.css**：

| Vant 变量 | 取值 |
|---|---|
| `--van-primary-color` / `success` / `danger` / `warning` | 对应 `--m-*` |
| `--van-text-color` / `-2` / `-3` | text-1 / text-3 / text-4 |
| `--van-background` / `-2` | bg-page / bg-card |
| `--van-border-color` | border |
| `--van-button-*` | 胶囊；large 44 / 默认 40 / small 32 / mini 28；字号 16 / 16 / 12 / 12；disabled 0.4 |
| `--van-toast-*` | 底色、圆角 12、14/20、文字 padding 16/24、最大宽 272、图标 24 |
| `--van-dialog-*` | 宽 303、圆角 16、标题 16/22 Medium、正文 14/20、按钮高 40 |
| `--van-overlay-background` | `rgba(0,0,0,.65)` |
| `--van-cell-*` | 14/20 字号，12 上下左右内边距 |
| `--van-field-label-color` / `placeholder-text-color` | text-2 / text-4 |
| `--van-checkbox-size` / `radio-size` | 18（Figma radio-icon-small） |
| `--van-dropdown-menu-height` / `box-shadow` | 44 / none |

## 6. 禁止

- 硬编码 hex（tokens.css 以外不出现色值；Vant 函数调用里用 `'var(--m-danger)'` 字符串）。
- 字号 / 行高落在档位之外（13、15、17 等）。
- 用 `#00AAA6` 当移动端主色。
