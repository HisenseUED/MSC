---
name: msc-kpi-cards
description: "MSC 定制：看板/仪表盘 KPI 指标卡的图标芯片样式与分组排版。用于指标卡、KPI 卡、看板总览、图标芯片、卡片分组分行等。"
user-invocable: false
---

# MSC 指标卡（KPI Card）

本 skill 对 Pangea 标准指标卡的**定制样式**约定。示例实现见模板页 `src/pages/Dashboard/index.vue`。

## 图标芯片（定版样式）

- **浅色底 + 同色深图标 + 无阴影**：底色用强调色 `accent + '1a'`（约 10% 透明度），图标用 `accent` 本色。
- 圆角 **10px** 的圆角方块；尺寸 38×38；图标 `font-size: 20px`。
- 图标描边 `stroke-width: 2.4` + 圆头（`stroke-linecap/linejoin: round`），让线性图标更有面性观感。

```vue
<span class="pg-kpi-chip" :style="{ backgroundColor: accent + '1a', color: accent }">
  <component :is="iconComponent" />
</span>
```
```css
.pg-kpi-chip {
  display: inline-flex; align-items: center; justify-content: center;
  width: 38px; height: 38px; border-radius: calc(var(--border-radius-large) + 2px); /* 10px */ font-size: 20px; flex-shrink: 0;
}
.pg-kpi-chip :deep(svg) { stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
```

### ❌ 反模式（勿用）
不要用「实心渐变底 + 白色图标 + 投影」的面性风格：
```css
/* 错误示范 —— 已否决 */
background-image: linear-gradient(135deg, ${accent}cc, ${accent});
color: #fff;
box-shadow: 0 6px 14px -4px ${accent}66;
```

## 卡片本体（与看板页外框一致）
- 卡底 `var(--color-fill-1)`、**无边框**、圆角 `--border-radius-large`、padding 16；标签 13/`text-2`；数值 28/600、可带 13px 单位；说明文案 12/`text-3`，上方 1px `border-2` 分隔线。
- 强调色用 hex（写在 `<script>` 里，如 teal `#00aaa6`、blue `#165dff`、purple `#722ed1`、gold `#f7ba1e`、green `#00b42a`、orange `#ff7d00`、red `#f53f3f`），芯片底色 `accent + '1a'`。
- 芯片圆角 10px 写成 `calc(var(--border-radius-large) + 2px)`（`check:tokens` 不接受写死 px）。
- 现成组件：`src/components/KpiCards.vue`（props：`items`、`hideSub`）。整页外框见 [msc-board-page.md](msc-board-page.md)。

## 分组排版（每组独占一行、各自撑满）

当 KPI 需要分组（如一组核心指标 + 一组衍生率值），用 `group` 字段把卡片分组：
- **每组渲染一个独立网格，各占一行**；
- 组内网格列数 = **本组卡片数**（让每组各自撑满整行、卡片等宽）；
- 非首组加 `--secondary` 紧凑样式与主组区分。

```ts
// 任一卡片声明 group 即进入分组模式；都不声明则退化为单组自适应流式布局
const kpiGroups = computed(() => {
  const grouped = kpis.value.some((k) => k.group !== undefined);
  if (!grouped) return [kpis.value];
  const map = new Map<number, Kpi[]>();
  kpis.value.forEach((k) => {
    const g = k.group ?? 0;
    if (!map.has(g)) map.set(g, []);
    map.get(g)!.push(k);
  });
  return [...map.keys()].sort((a, b) => a - b).map((g) => map.get(g)!);
});
const isGrouped = computed(() => kpiGroups.value.length > 1);
```
```vue
<div
  v-for="(group, gi) in kpiGroups" :key="gi"
  class="pg-kpis"
  :class="{ 'pg-kpis--grouped': isGrouped, 'pg-kpis--secondary': isGrouped && gi > 0 }"
  :style="isGrouped ? { gridTemplateColumns: `repeat(${group.length}, minmax(0, 1fr))` } : undefined"
>
  <div v-for="kpi in group" :key="kpi.key" class="pg-kpi"><!-- 卡片内容 --></div>
</div>
```
```css
.pg-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
.pg-kpis--grouped + .pg-kpis--grouped { margin-top: 16px; }  /* 组间纵向间距 */

/* 次级组：紧凑矮卡（仅改尺寸，不动颜色/图标/文案本身） */
.pg-kpis--secondary .pg-kpi { padding: 12px 16px; }
.pg-kpis--secondary .pg-kpi-chip { width: 30px; height: 30px; font-size: 16px; }
.pg-kpis--secondary .pg-kpi-value { margin: 8px 0 0; font-size: 20px; }
.pg-kpis--secondary .pg-kpi-sub { padding-top: 6px; border-top: none; }
```
