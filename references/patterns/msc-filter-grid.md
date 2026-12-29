---
name: msc-filter-grid
description: "MSC 定制：看板/多下拉筛选页的筛选项栅格——Arco 24 栅格响应式列数 + 默认只显示一行 + 展开/收起按钮 + 操作列 auto 轨道防溢出。用于筛选面板、筛选区、看板筛选、展开收起、响应式栅格等。"
user-invocable: false
---

# MSC 筛选项栅格（看板型筛选区）

这是一种**多筛选下拉项按栅格铺排 + 默认单行 + 展开/收起**的筛选区形态，常见于看板页 / 筛选项很多的列表页。
它与共享组件 [FilterBar](../components-shared/filter-bar.md)（筛选方案 + 搜索框 + 可展开高级面板）是**两种不同形态**：

- **FilterBar**：页头一行控件 + 可展开的「高级筛选面板」，适合"搜索为主、偶尔用多字段"。
- **本形态（filter-grid）**：整个筛选区就是一片**等宽筛选下拉栅格**，筛选项多、默认收起成一行，适合看板/强筛选页。

按场景选用；不要互相硬套。

## 0. 筛选面板容器（统一要求）
筛选区整体放在一个浅灰面板里，**不要裸放在白底上**：`background: var(--color-fill-1)` + `1px solid var(--color-border-3)` + `border-radius: var(--border-radius-medium)` + `padding: 12px`。脚手架的 `src/components/FilterGrid.vue` 根节点已内置（`.pg-filter-panel`）；自己写筛选栅格时必须带上这四条。重置 / 查询按钮带图标（刷新 / 搜索），占位符统一「请选择」。整页外框见 [msc-board-page.md](msc-board-page.md)。

## 1. Arco 24 栅格响应式列数

每个筛选项占位格数 → 每行列数 = 24 / 占位：

| 断点 | 分辨率 | 每行列数 |
|------|--------|----------|
| xs | < 576px | 1 |
| sm | ≥ 576px | 2 |
| md | ≥ 768px | 3 |
| lg | ≥ 992px | 3 |
| xl | ≥ 1200px | 4 |
| xxl | ≥ 1600px | 6 |

```ts
const winWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1440);
function onResize() { winWidth.value = window.innerWidth; }
onMounted(() => window.addEventListener('resize', onResize));
onBeforeUnmount(() => window.removeEventListener('resize', onResize));

const filterCols = computed(() => {
  const w = winWidth.value;
  if (w >= 1600) return 6;
  if (w >= 1200) return 4;
  if (w >= 768) return 3;   // 768 / 992 同为 3 列
  if (w >= 576) return 2;
  return 1;
});
```

## 2. 默认只显示一行 + 展开/收起

- 收起时只显示第一行筛选项（`列数 − 1` 个，末格留给操作区）；点「展开」显示全部、点「收起」回一行。
- 筛选项数不超过一行容量时不显示展开按钮。

```ts
const filterRowsExpanded = ref(false);
const collapsedCount = computed(() => Math.max(1, filterCols.value - 1)); // 收起行筛选项数（末格给操作区）
const hasMoreFilters = computed(() => filterDefs.value.length > collapsedCount.value);
const visibleFilterDefs = computed(() =>
  filterRowsExpanded.value ? filterDefs.value : filterDefs.value.slice(0, collapsedCount.value),
);

// 栅格列模板：
// - 收起态：筛选列等分 1fr + 末尾一个 auto 操作列（关键，防溢出，见第 3 点）
// - 展开态：等分 filterCols 列
const filterGridTemplate = computed(() =>
  filterRowsExpanded.value
    ? `repeat(${filterCols.value}, minmax(0, 1fr))`
    : `repeat(${collapsedCount.value}, minmax(0, 1fr)) auto`,
);
```

```vue
<div
  class="pg-filter-grid"
  :class="{ 'pg-filter-grid--collapsed': !filterRowsExpanded }"
  :style="{ gridTemplateColumns: filterGridTemplate }"
>
  <div v-for="def in visibleFilterDefs" :key="def.field" class="pg-filter-item">
    <label>{{ def.label }}</label>
    <a-select v-model="draft[def.field]" multiple allow-clear placeholder="请选择" />
  </div>

  <div class="pg-filter-action">
    <a-link v-if="hasMoreFilters" class="pg-filter-toggle" @click="filterRowsExpanded = !filterRowsExpanded">
      {{ filterRowsExpanded ? '收起' : '展开' }}
      <component :is="filterRowsExpanded ? IconDoubleUp : IconDoubleDown" />
    </a-link>
    <a-button @click="doReset">重置</a-button>
    <a-button type="primary" @click="doQuery">查询</a-button>
  </div>
</div>
```

## 3. 操作区（展开/收起 + 重置 + 查询）

- 展开/收起链接在**重置左侧**，三者**垂直居中**。
- ⚠️ **收起态关键坑**：操作列必须用 `auto` 轨道（模板已是 `repeat(N, 1fr) auto`），**不要**让操作占一个等分筛选列。否则窗口变窄时每列等比压缩，而「展开/重置/查询」三者有最小宽度压不下去 → 按钮内容向左溢出、压到相邻筛选项上（实际踩过的 bug）。用 `auto` 轨道则操作列按内容取宽，只压缩筛选列，永不重叠。
- 展开态操作格用 `grid-column: -2 / -1`（永远最后一列），适配 1/2/3/4/6 各断点列数，无需按断点写死。

```css
.pg-filter-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr)); /* 兜底；实际由内联 style 驱动 */
  gap: 0 12px;
}
/* 无脚本/首帧兜底：与 filterCols 断点一致（移动优先） */
@media (min-width: 576px)  { .pg-filter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 768px)  { .pg-filter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (min-width: 1200px) { .pg-filter-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (min-width: 1600px) { .pg-filter-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }

.pg-filter-item { padding-bottom: 12px; }

.pg-filter-action {
  display: flex;
  align-items: center;         /* 展开链接 + 重置 + 查询 垂直居中 */
  justify-content: flex-end;
  gap: 8px;
  padding-top: 28px;           /* label 22 + 间距 6，使操作区底边与输入框齐平 */
  padding-bottom: 12px;
}
.pg-filter-toggle { display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; }

/* 展开态：操作固定在最后一列（-2/-1 适配各断点列数，无需按断点写死） */
.pg-filter-grid:not(.pg-filter-grid--collapsed) .pg-filter-action {
  grid-column: -2 / -1;
}
```
