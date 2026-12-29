---
name: arco-vue-modal-patterns
description: "Arco Design Vue 弹窗与反馈模式。用于 `a-modal`、`v-model:visible`、确认流程、弹窗表单、Message、Notification 和 Drawer。"
user-invocable: false
---

# 弹窗与反馈模式

详细 API 参考 [modal.md](../components/feedback/modal.md)、[drawer.md](../components/feedback/drawer.md) 和 [message.md](../components/feedback/message.md)。

## 宽度档位（硬约束，先看这条）

| 场景 | 宽度 | 写法 |
|---|---|---|
| 确认类（删除确认 / 操作确认 / 风险提示） | **400** | `Modal.confirm / warning / info / error / success`，**不传 `width`** |
| 轻量录入、单选/单输入、简单信息展示 | **520** | `<a-modal>` 不传 `width`（默认即 520） |
| 字段较多需 2 列栅格、内容较长 | **720** | `:width="720"` |
| **弹窗内含表格等宽组件**（只读子表单、可编辑明细、宽列表） | **1000** | `:width="1000"` |

- **只有这三档 + 确认类 400，且不允许超过 1000**。不要写 712 / 800 / 960 / 1200；装不进 1000 的内容不该待在弹窗里 → 改独立页面（[page-form.md](page-form.md)）。
- **1000 档要能说出理由**：没有表格就降到 720 / 520。
- ⚠️ 确认类那 400 需要一条全局覆盖才是真实宽度：`.arco-modal` 是 **content-box**，simple 模式把 `padding: 24px 32px 32px` 加在根节点上，Arco 自带 `width: 400px` 实际渲染成 **464px**。脚手架已内置 `.arco-modal-simple { box-sizing: border-box }`（`src/styles/arco-overrides.less`，在 `main.ts` 引入），复制模板时勿丢。
- **机检**：`npm run check:tokens`（含在 `npm run gate`）会扫 `<a-modal>` 字面 `width`，非档位或 >1000 报错；`width="auto"` / `fullscreen` / 绑定表达式跳过。

## 受控弹窗

```vue
<script setup lang="ts">
import { ref } from 'vue';

const visible = ref(false);
</script>

<template>
  <a-button type="primary" @click="visible = true">打开</a-button>
  <a-modal v-model:visible="visible" title="编辑">
    <p>内容</p>
  </a-modal>
</template>
```

## 弹窗内表单

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';

const visible = ref(false);
const form = reactive({ name: '' });

const handleBeforeOk = async () => {
  if (!form.name) {
    Message.error('请输入名称');
    return false;
  }
  Message.success('保存成功');
  return true;
};
</script>

<template>
  <a-modal v-model:visible="visible" title="编辑" :on-before-ok="handleBeforeOk">
    <a-form :model="form" layout="vertical">
      <a-form-item field="name" label="名称" required>
        <a-input v-model="form.name" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
```

## 使用要点

- 弹窗和抽屉的可见性使用 `v-model:visible`。
- 异步确认、表单校验、关闭拦截使用文档中的 `on-before-ok` 或关闭前钩子。
- 轻量结果反馈使用 `Message`；需要标题、正文或更复杂内容时使用 `Notification`。
- `Message` 和 `Notification` 是全局服务 API，不是 `<a-message>` 或 `<a-notification>` 组件标签。

## 🎨 MSC 定制样式（本 skill 覆盖项）

### 四角圆角统一 8px + 底部圆角修复
- Arco `.arco-modal` 默认圆角取 `--border-radius-medium` = **4px**，MSC 设计稿要求弹窗**四角统一 8px**。
- **右下角呈直角是通用坑**：无 footer（`:footer="false"`）时 `.arco-modal-body` 是弹窗最后一个元素，且 `overflow:auto` 是矩形滚动容器，默认不带圆角 → 会盖住容器的底部圆角，使右下角（和左下角）变直角。必须**显式给 body 底部左右两角补 8px** + 容器 `overflow:hidden`。
- **选择器铁律**：`modal-class="xxx"` 这个类加在 **`.arco-modal` 元素本身**，必须用**同元素复合选择器** `.arco-modal.xxx`，**不能**用后代选择器 `.xxx .arco-modal`（匹配不到，等于没写）。
- 脚手架已内置 `.arco-modal.pg-modal` 的全局覆盖（`src/styles/arco-overrides.less`）。需要 8px 圆角的弹窗（尤其表格类/内容型）加 `modal-class="pg-modal"` 即可：

```vue
<a-modal
  v-model:visible="visible"
  :width="1000"
  :footer="false"
  title-align="start"
  align-center
  :body-style="{ maxHeight: bodyMaxHeight, overflowY: 'auto' }"
  modal-class="pg-modal"
>
  <template #title>标题</template>
  <div><!-- 内容 --></div>
</a-modal>
```

对应全局样式（已在 `arco-overrides.less`）：
```less
.arco-modal.pg-modal { border-radius: 8px; overflow: hidden; }
.arco-modal.pg-modal .arco-modal-body {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}
```

### 高度随视口自适应（内容型/表格型弹窗）
弹窗整体高度 ≤「视口高度 − 上下安全距离（各 40px，合计 80px）」；`align-center` + body 动态 `maxHeight` 内部滚动，内容多时只有 body 滚、标题固定。

```ts
const SAFE_GAP = 80;   // 上下安全距离合计
const CHROME = 110;    // 标题栏 + body 内边距的估算高度
const winHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 800);
const bodyMaxHeight = computed(() => `${Math.max(160, winHeight.value - SAFE_GAP - CHROME)}px`);
function onResize() { winHeight.value = window.innerHeight; }
onMounted(() => window.addEventListener('resize', onResize));
onBeforeUnmount(() => window.removeEventListener('resize', onResize));
```
```less
/* 整体限高 + 居中安全距离：不要覆盖 display（保留 Arco inline-block），否则破坏 align-center */
.arco-modal.pg-modal { top: 0; max-height: calc(100vh - 80px); }
```

### 弹窗顶部提示条（Alert）位置规范
弹窗里用来说明场景、规则、当前状态的**第一个 Alert**（如「同意后进入待决策…」「按平台订单号关联的整单发货信息…」），统一放在**标题栏正下方**，左右**拉通到弹窗边缘**：

- 紧贴标题栏分割线，不留上间距；宽度铺满弹窗（抵消 body 左右内边距），**无圆角**；与下方内容间距 `12px`。
- Alert 用 `a-alert` 默认类型，不加 `closable`、不加 `show-icon` 以外的自定义装饰。
- 每个弹窗**最多一条**顶部提示条；正文内的其它提示（例如某个字段的补充说明、局部规则提醒）仍用普通 `a-alert`（带圆角、放在对应内容旁），不要套这个类。
- 适用于审核/确认/关闭类表单弹窗、明细查看类弹窗；`Modal.confirm` 这类 simple 确认框不适用。

实现：给该 Alert 加 `class="pg-modal-alert"`，样式已内置在脚手架 `src/styles/arco-overrides.less`（依赖弹窗加了 `modal-class="pg-modal"`）：

```less
/* 抵消 .arco-modal-body 默认内边距（上 24px / 左右 20px） */
.arco-modal.pg-modal .pg-modal-alert {
  width: calc(100% + 40px);   /* a-alert 自带 width:100%，只写负 margin 右侧不会伸出 */
  margin: -24px -20px 12px;
  border-radius: 0;
}
```

```vue
<a-modal v-model:visible="visible" title="同意申请" :width="520" modal-class="pg-modal" title-align="start" align-center>
  <a-alert class="pg-modal-alert">同意后进入待决策，由订单管理岗执行 Make Decision。</a-alert>
  <a-form layout="vertical"> … </a-form>
</a-modal>
```

⚠ 坑：
- 必须是 `.arco-modal-body` 的**直接第一个子节点**（`v-if` 的 `<template>` 不产生节点，可放其中）；套在别的容器里负 margin 会错位。
- 不要改成给 body 设 `padding-top: 0` 再套负 margin，二者会叠加偏移。
- 只写 `margin: 0 -20px` 而不加 `width: calc(100% + 40px)`，Alert 只会整体左移，右侧留白。

### 弹窗标题左对齐（所有弹窗统一）
Arco 弹窗标题默认**居中**，MSC 规范要求**所有弹窗标题靠左**（审核/表单类、明细查看类、详情类一律如此），不区分有无 footer、宽度档位。

- 每个 `a-modal` 都显式写 `title-align="start"`（配合 `modal-class="pg-modal"`），新增弹窗时不要漏。
- 脚手架 `arco-overrides.less` 另有兜底，凡带 `pg-modal` 的弹窗标题强制靠左，防止漏写 `title-align` 时居中：

```less
.arco-modal.pg-modal .arco-modal-header .arco-modal-title {
  justify-content: flex-start;
  text-align: left;
}
```

- 标题旁的辅助说明（如 `Make Decision` 后面的售后单号）放在 `#title` 插槽里，同一行靠左排列，字号 12px、`--color-text-3`、常规字重。
- 例外：`Modal.confirm / warning / info` 等 simple 确认框沿用 Arco 默认样式，不适用本条。

```vue
<a-modal v-model:visible="visible" title="平台订单异常详情" :width="1000" modal-class="pg-modal" title-align="start" align-center :footer="false" />
```

### 确认类弹窗（Modal.confirm 等 simple 模式）：标题居左、按钮居右
`Modal.confirm / warning / info / error / success` 的 simple 弹窗，Arco 默认图标 + 标题居中、底部按钮居中。**MSC 规范统一为：图标 + 标题靠左，底部「取消 / 确定」靠右**（正文本来就左对齐）。
样式已内置在脚手架 `src/styles/arco-overrides.less`，无需页面自己写：
```less
.arco-modal.arco-modal-simple .arco-modal-header { justify-content: flex-start; }
.arco-modal.arco-modal-simple .arco-modal-title,
.arco-modal.arco-modal-simple .arco-modal-title.arco-modal-title-align-center { justify-content: flex-start; text-align: left; }
.arco-modal.arco-modal-simple .arco-modal-footer { text-align: right; }
```
⚠ 坑：选择器必须叠加 `.arco-modal` / `.arco-modal-title-align-center` 提高优先级。只写 `.arco-modal-simple .arco-modal-title` 会被按需加载的 Arco 组件样式盖住（标题带 `arco-modal-title-align-center` 类，默认 `justify-content:center`），表现为改了没效果。
宽度仍守 400 档（不传 `width`），见上文「宽度档位」。

