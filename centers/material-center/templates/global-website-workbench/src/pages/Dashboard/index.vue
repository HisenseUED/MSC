<script setup lang="ts">
import { locale, t } from '@/i18n';
/**
 * 数据看板（还原《海外官网.html》renderDashboard）
 * 筛选面板（9 项）→ 数据概览（第一排需求侧 4 个总量，第二排设计工时与素材量 5 个）→ 不同国家需求分布图（本期 / 上期）。
 * 原型数据为演示口径：查询只刷新提示，不改变数值；切换分布图指标按固定系数重算。
 */
import { computed, reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import {
  IconCheckCircle,
  IconClockCircle,
  IconDesktop,
  IconDown,
  IconFolder,
  IconImage,
  IconLoop,
  IconRefresh,
  IconRight,
  IconRocket,
  IconVideoCamera,
} from '@arco-iconbox/vue-pangea-mobile';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import KpiCards, { type KpiItem } from '@/components/KpiCards.vue';
import LazyChart from '@/components/LazyChart.vue';
import { COUNTRIES, T1_TYPES, T2_SECTIONS } from '@/data/mock';

/* ───── 筛选 ───── */
const DASH_BIZ = ['国际营销', '中国区营销', '区域营销'];
const DASH_BRANDS = ['海信', '东芝', '容声', '科龙', 'ASKO', 'Gorenje'];
const DASH_LEVELS = ['一级（战略级）', '二级（重点）', '三级（常规）'];
const DASH_OPS = ['刘扬', '陈晓雯', '黄俊'];
const DASH_PROMO = ['张启明', '李文静', '赵磊', '孙悦'];
const DASH_DESIGN = ['王思远', '周慧', '刘洋', '沈梦琪'];
const DASH_TYPES = Array.from(new Set([...T1_TYPES, ...T2_SECTIONS]));
const countryNames = COUNTRIES.map((c) => c.n);

interface DashFilter {
  biz: string;
  country?: string;
  brand?: string;
  type?: string;
  range: string[];
  ops?: string;
  promo?: string;
  design?: string;
  level?: string;
}
const defaults = (): DashFilter => ({ biz: '国际营销', range: ['2026-01-01', '2026-12-31'] });
const draft = reactive<DashFilter>(defaults());
const applied = reactive<DashFilter>(defaults());

const defs = computed<FilterDef[]>(() => [
  { key: 'biz', label: t('事业部') },
  { key: 'country', label: t('国家') },
  { key: 'brand', label: t('品牌') },
  { key: 'type', label: t('需求类型') },
  { key: 'range', label: t('时间') },
  { key: 'ops', label: t('运营对接人') },
  { key: 'promo', label: t('推广对接人') },
  { key: 'design', label: t('设计对接人') },
  { key: 'level', label: t('需求级别') },
]);

const doQuery = () => {
  Object.assign(applied, JSON.parse(JSON.stringify(draft)));
  Message.success(t('已按筛选条件刷新看板数据'));
};
const doReset = () => {
  Object.assign(draft, defaults(), { country: undefined, brand: undefined, type: undefined, ops: undefined, promo: undefined, design: undefined, level: undefined });
  Object.assign(applied, JSON.parse(JSON.stringify(draft)));
  Message.info(t('筛选条件已重置'));
};

/* ───── 数据概览 ───── */
const overviewOpen = ref(true);
const chartOpen = ref(true);
const row1 = computed<KpiItem[]>(() => [
  { key: 'total', label: t('需求总量'), value: 3955, accent: '#00aaa6', icon: IconFolder },
  { key: 'done', label: t('需求完成总量'), value: 2251, accent: '#00b42a', icon: IconCheckCircle },
  { key: 'wait', label: t('待上线需求量'), value: 1690, accent: '#165dff', icon: IconDesktop },
  { key: 'online', label: t('已上线需求量'), value: 376, accent: '#722ed1', icon: IconRocket },
]);

const row2 = computed<KpiItem[]>(() => [
  { key: 'hours', label: t('设计总工时'), value: 57904, accent: '#ff7d00', icon: IconClockCircle },
  { key: 'img', label: t('设计图片总量'), value: 130696, accent: '#00aaa6', icon: IconImage },
  { key: 'video', label: t('设计视频总量'), value: 1286, accent: '#165dff', icon: IconVideoCamera },
  { key: 'imgRe', label: t('设计图片反复上传总量'), value: 4287, accent: '#722ed1', icon: IconLoop },
  { key: 'videoRe', label: t('视频反复上传总量'), value: 962, accent: '#f53f3f', icon: IconRefresh },
]);


/* ───── 不同国家需求分布图 ───── */
const METRICS: Record<string, { label: string; factor: number }> = {
  total: { label: '总需求数', factor: 1 },
  done: { label: '需求完成数', factor: 0.62 },
  waiting: { label: '待上线需求量', factor: 0.21 },
  online: { label: '已上线需求量', factor: 0.15 },
};
/** 各国需求数量：[本期, 上期] */
const BARS: { n: string; v: [number, number] }[] = [
  { n: '美国', v: [60, 1] }, { n: '加拿大', v: [3, 21] }, { n: '墨西哥', v: [51, 4] },
  { n: '巴西', v: [58, 95] }, { n: '阿根廷', v: [39, 325] }, { n: '智利', v: [5, 4] },
  { n: '哥伦比亚', v: [335, 2] }, { n: '埃及', v: [303, 268] }, { n: '南非', v: [15, 2] },
  { n: '沙特阿拉伯', v: [154, 112] }, { n: '日本', v: [34, 11] }, { n: '韩国', v: [21, 8] },
];
const metric = ref('total');

// VChart 在 canvas 上渲染，需要字面色值（取 Pangea 色板 -6 阶）
const spec = computed(() => {
  const k = METRICS[metric.value].factor;
  const values = BARS.flatMap((r) => [
    { country: t(r.n), period: t('本期'), value: Math.round(r.v[0] * k) },
    { country: t(r.n), period: t('上期'), value: Math.round(r.v[1] * k) },
  ]);
  return {
    type: 'bar',
    data: [{ id: 'dist', values }],
    xField: ['country', 'period'],
    yField: 'value',
    seriesField: 'period',
    color: ['#00aaa6', '#165dff'],
    padding: { top: 24, right: 16, bottom: 8, left: 8 },
    bar: { style: { cornerRadius: [2, 2, 0, 0] } },
    label: { visible: true, position: 'outside', style: { fontSize: 11, fill: '#4e5969' } },
    legends: { visible: true, orient: 'top', position: 'end' },
    axes: [
      { orient: 'left', title: { visible: false }, grid: { visible: true, style: { lineDash: [3, 3], stroke: '#e5e6eb' } } },
      { orient: 'bottom', label: { style: { fontSize: 12, fill: '#4e5969' } } },
    ],
    tooltip: { mark: { title: { value: (d: { country: string }) => d.country } } },
  };
});
</script>

<template>
  <div class="db">
    <div class="db__head"><h1 class="db__title">{{ t('数据看板') }}</h1></div>

    <div class="db__body">
      <FilterGrid :defs="defs" @query="doQuery" @reset="doReset">
        <template #field="{ def }">
          <a-select v-if="def.key === 'biz'" v-model="draft.biz" :placeholder="t('请选择')">
            <a-option v-for="o in DASH_BIZ" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'country'" v-model="draft.country" :placeholder="t('请选择')" allow-clear allow-search>
            <a-option v-for="o in countryNames" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'brand'" v-model="draft.brand" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in DASH_BRANDS" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'type'" v-model="draft.type" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in DASH_TYPES" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-range-picker v-else-if="def.key === 'range'" v-model="draft.range" style="width: 100%" />
          <a-select v-else-if="def.key === 'ops'" v-model="draft.ops" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in DASH_OPS" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'promo'" v-model="draft.promo" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in DASH_PROMO" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'design'" v-model="draft.design" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in DASH_DESIGN" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'level'" v-model="draft.level" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in DASH_LEVELS" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
        </template>
      </FilterGrid>

      <section class="db__sec">
        <div class="db__sec-head">
          <button class="db__toggle" type="button" :aria-expanded="overviewOpen" :aria-label="t('收起 / 展开数据概览')" @click="overviewOpen = !overviewOpen">
            <component :is="overviewOpen ? IconDown : IconRight" />
          </button>
          <h2 class="db__sec-title">{{ t('数据概览') }}</h2>
        </div>
        <div v-show="overviewOpen" class="db__kpis">
          <KpiCards :items="row1" :columns="4" />
          <KpiCards :items="row2" :columns="5" />
        </div>
      </section>

      <section class="db__sec">
        <div class="db__sec-head">
          <button class="db__toggle" type="button" :aria-expanded="chartOpen" :aria-label="t('收起 / 展开分布图')" @click="chartOpen = !chartOpen">
            <component :is="chartOpen ? IconDown : IconRight" />
          </button>
          <h2 class="db__sec-title">{{ t('不同国家需求分布图') }}</h2>
          <a-select v-model="metric" class="db__metric" :style="{ width: '160px' }">
            <a-option v-for="(m, k) in METRICS" :key="k" :value="k">{{ t(m.label) }}</a-option>
          </a-select>
        </div>
        <div v-show="chartOpen" class="db__chart">
          <LazyChart :key="`${metric}-${locale}`" :spec="spec" height="360px" />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.db {
  min-height: 100%;
  background: var(--color-bg-1);
}
.db__head {
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
}
.db__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  color: var(--color-text-1);
}
.db__body {
  padding: 16px;
}
.db__sec {
  margin-top: 20px;
}
.db__sec-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.db__toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  color: var(--color-text-2);
  background: transparent;
  border: 0;
  border-radius: var(--border-radius-medium);
  cursor: pointer;
}
.db__toggle:hover {
  background: var(--color-fill-2);
}
.db__sec-title {
  margin: 0;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-1);
}
.db__metric {
  width: 160px;
  margin-left: auto;
}
.db__kpis {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.db__chart {
  padding: 12px 8px 0;
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-large);
}
</style>
