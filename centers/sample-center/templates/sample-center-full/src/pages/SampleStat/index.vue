<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/**
 * 上样进度统计
 * 看板型筛选栅格 + 4 张指标卡 + 门店 / 营销中心 / 办事处 / 网格经理 四个维度的列表与下钻
 */
import { computed, reactive, ref, watch } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconCheckCircle, IconExclamationCircle, IconArrowRise, IconStorage } from '@arco-iconbox/vue-pangea-mobile';
import PageCard from '@/components/PageCard.vue';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import KpiCards, { type KpiItem } from '@/components/KpiCards.vue';
import DrillModal from './DrillModal.vue';
import { MGR_PINYIN, ssRows } from '@/data/mock';
import type { RawSsRow } from '@/data/types';
import { downloadXls } from '@/utils/export';
import { statusColor } from '@/utils/statusTag';

// ====== 筛选 ======
const defs: FilterDef[] = [
  { key: 'mkt', label: '营销中心' },
  { key: 'ofc', label: '办事处' },
  { key: 'mgr', label: '网格经理' },
  { key: 'shop', label: '商家' },
  { key: 'store', label: '门店' },
  { key: 'model', label: '型号' },
  { key: 'range', label: '时间选择' },
];
interface Filter {
  mkt: string[];
  ofc: string[];
  mgr: string;
  shop: string[];
  store: string[];
  model: string[];
  range: string[];
}
const emptyFilter = (): Filter => ({ mkt: [], ofc: [], mgr: '', shop: [], store: [], model: [], range: [] });
const draft = reactive<Filter>(emptyFilter());
const applied = reactive<Filter>(emptyFilter());

const uniqSorted = (arr: string[]) => Array.from(new Set(arr)).sort();
const options = {
  mkt: uniqSorted(ssRows.map((r) => r.mkt)),
  ofc: uniqSorted(ssRows.map((r) => r.ofc)),
  mgr: uniqSorted(ssRows.map((r) => r.mgr)),
  shop: uniqSorted(ssRows.map((r) => r.shopName)),
  store: uniqSorted(ssRows.map((r) => r.store)),
  model: uniqSorted(ssRows.map((r) => r.model)),
};
/** 网格经理：支持汉字 / 拼音搜索 */
function mgrFilter(input: string, option: { value?: unknown }) {
  const kw = input.trim().toLowerCase().replace(/ /g, '');
  const name = String(option.value ?? '');
  return !kw || name.includes(kw) || (MGR_PINYIN[name] || '').includes(kw);
}

function match(r: RawSsRow) {
  const o = applied;
  if (o.mkt.length && !o.mkt.includes(r.mkt)) return false;
  if (o.ofc.length && !o.ofc.includes(r.ofc)) return false;
  if (o.mgr && o.mgr !== r.mgr) return false;
  if (o.shop.length && !o.shop.includes(r.shopName)) return false;
  if (o.store.length && !o.store.includes(r.store)) return false;
  if (o.model.length && !o.model.includes(r.model)) return false;
  const [ds, de] = o.range;
  if (ds || de) {
    if (!r.plantTime || r.plantTime === '—') return false;
    const d = r.plantTime.slice(0, 10);
    if (ds && d < ds) return false;
    if (de && d > de) return false;
  }
  return true;
}

const pagination = reactive({
  current: 1,
  pageSize: 10,
  showTotal: true,
  showJumper: true,
  showPageSize: true,
  pageSizeOptions: [10, 20, 30, 50],
});

/** 已认购在前（按认购时间倒序），未认购在后（按上样截止升序） */
const view = computed(() =>
  ssRows
    .filter(match)
    .slice()
    .sort((a, b) => {
      const sa = a.subStatus === '已认购';
      const sb = b.subStatus === '已认购';
      if (sa !== sb) return sa ? -1 : 1;
      if (sa && sb) return (b.subTime || '').localeCompare(a.subTime || '');
      return (a.plantDeadline || '').localeCompare(b.plantDeadline || '');
    }),
);

function doQuery() {
  Object.assign(applied, JSON.parse(JSON.stringify(draft)));
  pagination.current = 1;
}
function doReset() {
  Object.assign(draft, emptyFilter());
  Object.assign(applied, emptyFilter());
  pagination.current = 1;
  Message.success('已重置筛选项');
}

// ====== 看板 ======
const filterActive = computed(() => {
  const o = applied;
  return !!(o.mkt.length || o.ofc.length || o.mgr || o.shop.length || o.store.length || o.model.length || o.range.length);
});
const kpis = computed<KpiItem[]>(() => {
  let vals: (string | number)[] = [1721, 1248, '72.5%', 34];
  if (filterActive.value) {
    const stores = new Set(view.value.map((r) => r.cis));
    const done = new Set(view.value.filter((r) => r.subStatus === '已认购').map((r) => r.cis));
    const t = stores.size;
    const d = done.size;
    vals = [t, d, (t ? Math.round((d / t) * 1000) / 10 : 0).toFixed(1) + '%', t - d];
  }
  const pre = filterActive.value ? '当前筛选范围：' : '';
  const sub = (s: string) => pre + (pre ? s.replace('默认显示', '') : s);
  return [
    { key: 'total', label: '认购任务门店数', value: vals[0], accent: '#165dff', icon: IconStorage, sub: sub('默认显示本月 1 日至当日纳入新品认购任务的门店数量') },
    { key: 'done', label: '已认购门店', value: vals[1], accent: '#00aaa6', icon: IconCheckCircle, sub: sub('默认显示本月 1 日至当日已完成新品认购的门店数量') },
    { key: 'rate', label: '认购完成率', value: vals[2], accent: '#722ed1', icon: IconArrowRise, sub: sub('默认显示本月 1 日至当日的「已认购门店数量 ÷ 认购任务门店数量」计算') },
    { key: 'pending', label: '待认购提醒', value: vals[3], accent: '#f53f3f', icon: IconExclamationCircle, sub: sub('默认显示本月 1 日至当日未完成认购、临近认购截止时间的门店数量') },
  ];
});

// ====== 列表 ======
type Tab = 'store' | 'mkt' | 'ofc' | 'mgr';
const tab = ref<Tab>('store');
const storeSelected = ref<string[]>([]);
const aggSelected = reactive<Record<string, string[]>>({ mkt: [], ofc: [], mgr: [] });
watch(tab, () => (pagination.current = 1));

const storeColumns = withEllipsis([
  { title: '序号', slotName: 'no', width: 70, fixed: 'left' as const },
  { title: '营销中心', dataIndex: 'mkt', width: 130 },
  { title: '所属办事处', dataIndex: 'ofc', width: 130 },
  { title: '门店编码', dataIndex: 'cis', width: 130 },
  { title: '门店名称', dataIndex: 'store', width: 170, ellipsis: true, tooltip: true },
  { title: '所属商家编码', dataIndex: 'shopCode', width: 140 },
  { title: '所属商家名称', dataIndex: 'shopName', width: 190, ellipsis: true, tooltip: true },
  { title: '任务商家编码', dataIndex: 'tsCode', width: 140 },
  { title: '任务商家名称', dataIndex: 'tsName', width: 190, ellipsis: true, tooltip: true },
  { title: '型号', dataIndex: 'model', width: 140 },
  { title: '物料组', dataIndex: 'matGrp', width: 120 },
  { title: '门店', dataIndex: 'short', width: 160, ellipsis: true, tooltip: true },
  { title: '任务单号', dataIndex: 'taskId', width: 160 },
  { title: '机器编号', dataIndex: 'sn', width: 150 },
  { title: '任务类型', dataIndex: 'taskType', width: 100 },
  { title: '样机来源', dataIndex: 'src', width: 100 },
  { title: 'BD', dataIndex: 'bd', width: 70 },
  { title: 'BU', dataIndex: 'bu', width: 70 },
  { title: '网格经理', dataIndex: 'grid', width: 100 },
  { title: '办事处经理', dataIndex: 'mgr', width: 100 },
  { title: '认购有效期时间', dataIndex: 'valid', width: 200 },
  { title: '认购状态', slotName: 'sub', width: 100 },
  { title: '认购时间', dataIndex: 'subTime', width: 170 },
  { title: '上样截止时间', dataIndex: 'plantDeadline', width: 130 },
  { title: '上样状态', slotName: 'plant', width: 100 },
  { title: '上样时间', dataIndex: 'plantTime', width: 170 },
]);

interface AggRow {
  key: string;
  vals: string[];
  total: number;
  sub: number;
  pending: number;
  plant: number;
  subCnt: number;
  rate: number;
  prate: number;
}
function aggKey(t: Exclude<Tab, 'store'>, r: RawSsRow) {
  return t === 'mkt' ? r.mkt : t === 'ofc' ? r.mkt + '|' + r.ofc : r.mgr;
}
const aggRows = computed<AggRow[]>(() => {
  if (tab.value === 'store') return [];
  const t = tab.value;
  const g = new Map<string, { vals: string[]; stores: Set<string>; sub: Set<string>; plant: Set<string>; subCnt: number }>();
  view.value.forEach((r) => {
    const k = aggKey(t, r);
    if (!g.has(k)) g.set(k, { vals: t === 'mkt' ? [r.mkt] : t === 'ofc' ? [r.mkt, r.ofc] : [r.mgr], stores: new Set(), sub: new Set(), plant: new Set(), subCnt: 0 });
    const o = g.get(k)!;
    o.stores.add(r.cis);
    if (r.subStatus === '已认购') {
      o.sub.add(r.cis);
      o.subCnt++;
    }
    if (r.plantStatus === '已上样') o.plant.add(r.cis);
  });
  return Array.from(g.entries())
    .map(([key, o]) => {
      const total = o.stores.size;
      return {
        key,
        vals: o.vals,
        total,
        sub: o.sub.size,
        pending: total - o.sub.size,
        plant: o.plant.size,
        subCnt: o.subCnt,
        rate: total ? Math.round((o.sub.size / total) * 1000) / 10 : 0,
        prate: total ? Math.round((o.plant.size / total) * 1000) / 10 : 0,
      };
    })
    .sort((x, y) => y.rate - x.rate || y.sub - x.sub);
});
const aggColumns = computed(() => {
  const lead =
    tab.value === 'mkt'
      ? [{ title: '营销中心', slotName: 'v0', width: 160 }]
      : tab.value === 'ofc'
        ? [{ title: '营销中心', slotName: 'v0', width: 150 }, { title: '所属办事处', slotName: 'v1', width: 150 }]
        : [{ title: '网格经理', slotName: 'v0', width: 140 }];
  return withEllipsis([
    { title: '序号', slotName: 'no', width: 70 },
    ...lead,
    { title: '新品认购数量', dataIndex: 'subCnt', width: 120 },
    { title: '门店数', dataIndex: 'total', width: 90 },
    { title: '已认购门店', dataIndex: 'sub', width: 110 },
    { title: '未认购门店', dataIndex: 'pending', width: 110 },
    { title: '认购完成率', slotName: 'rate', width: 110 },
    { title: '已上样门店', dataIndex: 'plant', width: 110 },
    { title: '上样完成率', slotName: 'prate', width: 110 },
    { title: '操作', slotName: 'ops', width: 80, fixed: 'right' as const },
  ]);
});

// ====== 下钻 / 导出 ======
const drillRef = ref<InstanceType<typeof DrillModal>>();
const tabLabel: Record<Exclude<Tab, 'store'>, string> = { mkt: '营销中心', ofc: '办事处', mgr: '网格经理' };
function drill(r: AggRow) {
  const t = tab.value as Exclude<Tab, 'store'>;
  const rows = view.value.filter((x) => aggKey(t, x) === r.key);
  const title = t === 'mkt' ? `${r.key} · 门店认购与上样明细` : t === 'ofc' ? `${r.key.replace('|', ' / ')} · 门店认购与上样明细` : `${r.key} · 负责门店认购与上样明细`;
  drillRef.value?.open(title, rows);
}

function exportList() {
  if (tab.value === 'store') {
    const list = storeSelected.value.length ? view.value.filter((r) => storeSelected.value.includes(r.sn)) : view.value;
    if (!list.length) {
      Message.warning('暂无可导出的数据');
      return;
    }
    downloadXls(
      '上样进度统计-门店.xls',
      storeColumns.map((c) => c.title),
      list.map((r, i) => [i + 1, r.mkt, r.ofc, r.cis, r.store, r.shopCode, r.shopName, r.tsCode, r.tsName, r.model, r.matGrp, r.short, r.taskId, r.sn, r.taskType, r.src, r.bd, r.bu, r.grid, r.mgr, r.valid, r.subStatus, r.subTime, r.plantDeadline, r.plantStatus, r.plantTime]),
    );
    Message.success(`已导出 ${list.length} 条上样记录`);
    return;
  }
  const t = tab.value;
  const picked = aggSelected[t];
  const list = picked.length ? aggRows.value.filter((r) => picked.includes(r.key)) : aggRows.value;
  if (!list.length) {
    Message.warning('暂无可导出的数据');
    return;
  }
  const lead = t === 'mkt' ? ['营销中心'] : t === 'ofc' ? ['营销中心', '所属办事处'] : ['网格经理'];
  downloadXls(
    `上样进度统计-${tabLabel[t]}.xls`,
    ['序号', ...lead, '新品认购数量', '门店数', '已认购门店', '未认购门店', '认购完成率', '已上样门店', '上样完成率'],
    list.map((r, i) => [i + 1, ...r.vals, r.subCnt, r.total, r.sub, r.pending, r.rate.toFixed(1) + '%', r.plant, r.prate.toFixed(1) + '%']),
  );
  Message.success(`已导出${picked.length ? '已选' : '全部'} ${list.length} 个${tabLabel[t]}`);
}
</script>

<template>
  <PageCard title="上样进度统计">
    <template #filter>
      <FilterGrid :defs="defs" @query="doQuery" @reset="doReset">
        <template #field="{ def }">
          <a-select v-if="def.key === 'mgr'" v-model="draft.mgr" placeholder="请选择（支持汉字 / 拼音搜索）" allow-clear allow-search :filter-option="mgrFilter">
            <a-option v-for="n in options.mgr" :key="n" :value="n">{{ n }}<span class="pg-ss__py">{{ MGR_PINYIN[n] }}</span></a-option>
          </a-select>
          <a-range-picker v-else-if="def.key === 'range'" v-model="draft.range" style="width: 100%" />
          <a-select
            v-else
            v-model="(draft as any)[def.key]"
            multiple
            allow-clear
            allow-search
            :max-tag-count="1"
            placeholder="请选择"
          >
            <a-option v-for="o in (options as any)[def.key]" :key="o" :value="o">{{ o }}</a-option>
          </a-select>
        </template>
      </FilterGrid>
    </template>

    <template #kpi>
      <KpiCards :items="kpis" />
    </template>

    <a-space :size="8" class="pg-ss__toolbar">
      <a-button @click="exportList">导出</a-button>
    </a-space>
    <a-tabs v-model:active-key="tab" size="small">
        <a-tab-pane key="store" title="门店" />
        <a-tab-pane key="mkt" title="营销中心" />
        <a-tab-pane key="ofc" title="办事处" />
        <a-tab-pane key="mgr" title="网格经理" />
      </a-tabs>
      <a-table
        v-if="tab === 'store'"
        row-key="sn"
        :columns="storeColumns"
        :data="view"
        :pagination="pagination"
        :row-selection="{ type: 'checkbox', showCheckedAll: true }"
        v-model:selected-keys="storeSelected"
        :scroll="{ x: 3650 }"
        @page-change="(p: number) => (pagination.current = p)"
        @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
      >
        <template #empty>暂无符合条件的上样记录</template>
        <template #no="{ rowIndex }">{{ (pagination.current - 1) * pagination.pageSize + rowIndex + 1 }}</template>
        <template #sub="{ record }"><a-tag :color="statusColor(record.subStatus)">{{ record.subStatus }}</a-tag></template>
        <template #plant="{ record }"><a-tag :color="statusColor(record.plantStatus)">{{ record.plantStatus }}</a-tag></template>
      </a-table>

      <a-table
        v-else
        :key="tab"
        row-key="key"
        :columns="aggColumns"
        :data="aggRows"
        :pagination="false"
        :row-selection="{ type: 'checkbox', showCheckedAll: true }"
        v-model:selected-keys="aggSelected[tab]"
        :scroll="{ x: 1320 }"
      >
        <template #empty>暂无符合条件的记录</template>
        <template #no="{ rowIndex }">{{ rowIndex + 1 }}</template>
        <template #v0="{ record }">{{ record.vals[0] }}</template>
        <template #v1="{ record }">{{ record.vals[1] }}</template>
        <template #rate="{ record }"><span class="pg-ss__rate">{{ record.rate.toFixed(1) }}%</span></template>
        <template #prate="{ record }"><span class="pg-ss__rate">{{ record.prate.toFixed(1) }}%</span></template>
        <template #ops="{ record }"><a-link @click="drill(record)">查看</a-link></template>
      </a-table>
      <div v-if="tab !== 'store'" class="pg-ss__total">共 {{ aggRows.length }} 个{{ tabLabel[tab] }}</div>

    <template #extra>
      <DrillModal ref="drillRef" />
    </template>
  </PageCard>
</template>

<style scoped>
.pg-ss__toolbar {
  display: flex;
  margin-bottom: 12px;
}
.pg-ss__py {
  margin-left: 8px;
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-ss__rate {
  color: var(--color-text-1);
}
.pg-ss__total {
  margin-top: 12px;
  font-size: 14px;
  color: var(--color-text-1);
}
</style>
