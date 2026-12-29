# 按钮 · 轻提示 · 对话框 · 遮罩

来源：**信天翁 · 营销领域移动端规范**（fileKey `AhOuZSKobKwRsFV09qdMDv`）。该文件是营销领域移动端的**通用组件规范**，与 MSC 业务稿（`S8QYNfrcCBwMcjiuhUlJZT`）冲突时，**组件外观以本规范为准**。

| 组件 | Node | 实现 |
|---|---|---|
| 按钮 | `26:2291` | Vant `van-button` + tokens.css 变量 + vant-overrides.css |
| 轻提示 | `63:3111` | `utils/feedback.ts` 的 `toast*` |
| 对话框 | `72:1595` | `utils/feedback.ts` 的 `confirm` / `alert`；富内容用 `MDialog` |
| 遮罩 | `62:3368` | `--van-overlay-background: rgba(0,0,0,.65)` |

数值来自 1x 截图像素测量（该文件的 design-context 接口当时不可用）。Figma 恢复可读后，用 `get_design_context` 复核本表。

---

## 1. 按钮（26:2291）

**全部胶囊形（radius 999）**，字重 Medium。

| 档位 | 高 / 字号 / 左右内边距 | Vant 写法 | 场景 |
|---|---|---|---|
| L | 44 / 16 / 16 | `size="large"` 或放进 `MFooterBar`（自动 44） | 底部 CTA、通栏按钮（375 下 343 宽） |
| M | 40 / 16 / 16 | 默认（不写 size） | 对话框按钮、页面内主操作行 |
| M- | 36 / 14 / 16 | `class="m-btn-36"` | 卡片内较强操作（规范第 3 档，Vant 无对应 size） |
| S | 32 / 12 / 16 | `size="small"` | 列表卡片内操作、空状态引导 |
| XS | 28 / 12 / 12 | `size="mini"` | 导航栏右侧「操作 / 关闭」、行内小按钮 |

| 类型 | 外观 | Vant 写法 |
|---|---|---|
| 主按钮 | 主色底 `#22BBB3` 白字 | `type="primary"` |
| 描边次按钮 | 白底、`primary-3 #90DDD9` 1px 边框、主色字 | `type="primary" plain` |
| 线框灰按钮（卡片次要操作） | 白底、gray-4 `#C9CDD4` 1px 边框、text-2 字 | `plain class="m-btn-gray"`（配 `size="small"` 32 高） |
| 浅色按钮 | `#ECF8F8` 底、主色字 | `class="m-btn-light"` |
| 灰色按钮 | `#F2F3F5` 底、text-1 字、无边框 | 默认 type |
| 危险 | danger 底 | `type="danger"`（仅不可逆操作） |
| 禁用 | 原样式 40% 不透明 | `disabled` |
| 加载 | 文字前加转圈 | `loading` |

**组合规则**

- 双按钮：**左次右主**，左 `plain primary`、右 `primary`，等宽，间距 16（对话框）/ 12（底部栏）。
- 卡片内操作（`MCard #actions`）：主要 = 线框绿 32，次要 = 线框灰 32，多个按钮间距 **8**，详见 components.md「卡片操作按钮」。
- 同一组最多 1 个主按钮；取消 / 上一步 / 返回首页一律用描边次按钮，**不要用灰色默认按钮**。
- 规范里的渐变色按钮（红、橙、蓝、紫）是营销活动专用，业务页面不用。

## 2. 轻提示（63:3111）

外观：`rgba(29,33,41,.7)` 底（text-1 @70%）、圆角 12、白字 14/20、居中显示、2 秒自动消失。

| 类型 | API | 图标 | 尺寸 | 用途 |
|---|---|---|---|---|
| 纯文字 | `toast(msg)` | 无 | padding 16/24，最大宽 272，最多 3 行 | 校验不通过、轻量说明 |
| 成功 | `toast.success(msg)` | 圆形对勾（`passed`） | padding 16，最小宽 88，高 84，图标 24，图文间距 8 | 操作完成 |
| 警告 | `toast.warning(msg)` | 圆形叹号（`warning-o`） | 同上 | 不允许的操作、前置条件不满足 |
| 失败 | `toast.fail(msg)` | 圆形叉号 | 同上 | 提交 / 请求失败 |
| 信息 | `toast.info(msg)` | 圆形 i（`info-o`） | 同上 | 网络、系统状态 |
| 加载 | `toast.loading(msg)` → `toast.close()` | 24 转圈 | 同上，禁止背景点击 | 等待接口 |

**文案**：图标型 ≤ 10 字，写结果不写过程（「设置成功」而不是「已为您设为收款账号」）；需要说明后续影响时改用对话框或结果页。

## 3. 对话框（72:1595）

外观：宽 303、白底、圆角 16、遮罩 0.65。标题 16/22 Medium 居中；正文 14/20 text-1 居中。按钮高 40 胶囊，左右内边距 24、底 24，按钮间距 16。

| 形态 | 间距 | 实现 |
|---|---|---|
| 标题 + 正文 + 双按钮 | 上 20 → 标题 → 12 → 正文 → 24 → 按钮 → 24 | `confirm({ title, message })` |
| 仅标题 + 按钮 | 标题上下各 36 | `confirm({ title, message: '' })` 或 `alert({ title, message: '' })` |
| 单按钮告知 | 同上，单个主按钮通栏 | `alert({ title, message })` |
| 状态图标 | 上 32 → 图标 48 → 16 → 标题 → 8 → 说明 → 按钮 | `<MDialog status="success" / "error">` |
| 正文 + 提示框 | 正文下方浅橙底框 `#FFF7E8` 圆角 8，12/18 warning 色 | `<MDialog>` + `.m-dialog__warn` |
| 正文 + 链接 | 主色 14/20 文字链接（查看明细、保存二维码） | `<MDialog>` + `.m-dialog__link` |
| 红色要点列表 | danger 色 14/20 编号列表 | `<MDialog>` + `.m-dialog__list` |
| 长文本 / 协议 | 正文左对齐，内容区最高 50vh 内部滚动 | `<MDialog>` + `.m-dialog__left` |

**规则**

- 按钮文案用动词说清后果（「确认关闭」「继续签约」「离开」），取消侧可写「继续支付」这类保留当前操作的文案。
- 危险操作：`confirm({ danger: true })`，主按钮变 danger 色。
- 页面里**不要直接调用** vant 的 `showToast` / `showConfirmDialog` / `showDialog`，统一走 `@/utils/feedback`，否则图标、按钮顺序、主题会不一致。
- `confirm` 返回 `Promise<boolean>`，不抛异常：`if (!(await confirm({...}))) return;`

```ts
import { confirm, toast } from '@/utils/feedback';

const ok = await confirm({ title: '设为收款账号', message: '设置后原收款账户自动取消。' });
if (!ok) return;
toast.success('设置成功');
```

```vue
<MDialog v-model:show="showT0" title="T+0 日签约" confirm-text="继续签约" @confirm="go">
  <p>T+0 签约后，收款当日到账。</p>
  <p class="m-dialog__warn">温馨提示：需额外收取万分之五手续费。</p>
</MDialog>

<MDialog v-model:show="done" status="success" title="签约资料已提交" confirm-text="我知道了" :show-cancel="false" @confirm="back">
  审核结果约 1 小时内同步，可在列表查看进度
</MDialog>
```

`MDialog` props：`title`、`status`（`success` | `error`）、`confirmText`、`cancelText`、`showCancel`、`danger`、`beforeConfirm`（返回 false 不关闭）；事件 `confirm` / `cancel`；默认插槽为内容。

## 4. 遮罩（62:3368）

`rgba(0,0,0,.65)`，所有 popup / dialog / action-sheet 共用（`--van-overlay-background`）。

## 5. 实现位置

| 文件 | 内容 |
|---|---|
| `src/styles/tokens.css` | `--van-button-*`、`--van-toast-*`、`--van-dialog-*`、`--van-overlay-*` 变量 |
| `src/styles/vant-overrides.css` | 变量覆盖不到的结构：描边按钮边框色、浅色 / 36 档按钮、toast border-box、对话框按钮配色与等宽。**全局非 scoped**（toast / dialog 挂在 body 上） |
| `src/utils/feedback.ts` | `toast` / `confirm` / `alert` |
| `src/components/msc/MDialog.vue` | 富内容对话框 |

`main.ts` 引入顺序：`vant/lib/index.css` → `tokens.css` → `base.css` → `vant-overrides.css`。
