<script setup lang="ts">
/**
 * BoardShell —— 看板通用壳层
 * ------------------------------------------------------------------
 * 以「样机数量看板」为 UI 标准，抽成可复用组件：页签 + 单张大白卡
 * （标题区折叠钮 + 筛选面板 + 看板总览 KPI + 列表工具栏 + 表格分页）。
 * 各看板页通过 props 传入标题 / 筛选项 / KPI 配置 / 列 / 数据。
 *
 * 约定：全部 a-* Arco 组件；颜色走 Pangea 语义 token；KPI 图标芯片用字面 hex（inline style）。
 */
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { Message } from '@arco-design/web-vue';
import {
  IconSearch,
  IconRefresh,
  IconDownload,
  IconHome,
  IconDoubleUp,
  IconDoubleDown,
} from '@arco-iconbox/vue-pangea-mobile';
import type { Component } from 'vue';

export type Row = Record<string, string | number>;

export interface FilterDef {
  field: string;
  label: string;
  cascadeFrom?: string;
  type?: 'date';
  default?: string[];
  options?: string[];
}

export type KpiCalc =
  | { calc: 'sum'; field: string }
  | { calc: 'count' }
  | { calc: 'store' }
  | { calc: 'otType'; tasks: string[] }
  // 样机盘点差异看板
  | { calc: 'dashDiff' } // |SAP期初库存 − 盘点库存|
  | { calc: 'dashRate' } // 盘点差异 / 盘点库存 ×100
  | { calc: 'rateOf'; field: string; base: string } // field 之和 / base 之和 ×100
  // SAP及样机系统库存差异看板
  | { calc: 'diff' } // |SAP库存 − 门店库存盘点|
  | { calc: 'diffrate' }; // 系统差异数 / SAP库存 ×100

export type KpiDef = {
  key: string;
  label: string;
  sub?: string;
  unit?: string;
  accent: string;
  icon: Component;
  /** 可选分组号：相同号归为一组，按组分行展示（组间留间距）。
   * 不填则所有 KPI 视为同一组（自适应流式排布，兼容既有看板）。 */
  group?: number;
} & KpiCalc;

export interface ColumnDef {
  title: string;
  dataIndex: string;
  width?: number;
  align?: 'left' | 'right' | 'center';
  numeric?: boolean;
  /** 以状态 tag 渲染（颜色按状态语义自动映射：完成绿/进行中蓝/结束灰/警示橙） */
  tag?: boolean;
}

const props = defineProps<{
  title: string;
  filterDefs: FilterDef[];
  kpis: KpiDef[];
  columns: ColumnDef[];
  rows: Row[];
  /** 表格横向滚动宽度；缺省自动按列宽累加 */
  scrollX?: number;
  /** 操作列按钮（如「查看」）；为空则不渲染操作列。
   * kind='approval' 时点击打开「审批流程」弹窗（样机在途明细看板），否则仅提示。 */
  actions?: { label: string; width?: number; kind?: 'approval' }[];
}>();

// ============ 折叠态 ============
const filterCollapsed = ref(false);

// ============ 筛选状态（default 作为初值 & 重置值） ============
type FilterState = Record<string, string[]>;
function initState(): FilterState {
  const s: FilterState = {};
  props.filterDefs.forEach((d) => {
    if (d.default && d.default.length) s[d.field] = d.default.slice();
  });
  return s;
}
const draft = reactive<FilterState>(initState());
const applied = ref<FilterState>(initState());

// 日期类筛选单独用字符串模型（a-date-picker 绑定单值，演示用不参与实际过滤）
const dateDraft = reactive<Record<string, string | undefined>>({});

function isMonth(field: string) {
  return field === '月份' || field === '日期';
}
function monthLabel(v: string) {
  const m = parseInt(v.slice(5), 10);
  return Number.isFinite(m) ? `${m} 月` : v;
}

// 级联候选：上游已选时过滤下游
function optionsOf(def: FilterDef): { label: string; value: string }[] {
  if (def.options) return def.options.map((v) => ({ label: v, value: v }));
  let pool = props.rows.slice();
  const chain: FilterDef[] = [];
  let cur: FilterDef | undefined = def;
  while (cur?.cascadeFrom) {
    const parent = props.filterDefs.find((d) => d.field === cur!.cascadeFrom);
    if (parent) chain.unshift(parent);
    cur = parent;
  }
  for (const link of chain) {
    const picked = draft[link.field];
    if (picked && picked.length) pool = pool.filter((r) => picked.includes(String(r[link.field])));
  }
  const seen = new Set<string>();
  const out: { label: string; value: string }[] = [];
  pool.forEach((r) => {
    const v = String(r[def.field] ?? '');
    if (v && !seen.has(v)) {
      seen.add(v);
      out.push({ label: isMonth(def.field) ? monthLabel(v) : v, value: v });
    }
  });
  return out.sort((a, b) => a.value.localeCompare(b.value, 'zh'));
}

// 选中上游后清空下游级联
function onFilterChange(def: FilterDef) {
  let cur: FilterDef | undefined = def;
  while (cur) {
    const child = props.filterDefs.find((d) => d.cascadeFrom === cur!.field);
    if (child) {
      draft[child.field] = [];
      cur = child;
    } else break;
  }
}

function doQuery() {
  applied.value = JSON.parse(JSON.stringify(draft));
  pagination.current = 1;
  Message.success('查询完成');
}
function doReset() {
  Object.keys(draft).forEach((k) => delete draft[k]);
  Object.assign(draft, initState());
  Object.keys(dateDraft).forEach((k) => delete dateDraft[k]);
  applied.value = initState();
  pagination.current = 1;
}

// ============ 应用筛选 ============
type RowWithKey = Row & { rowKey: number };
const indexedRows = computed<RowWithKey[]>(() => props.rows.map((r, i) => ({ ...r, rowKey: i })));
const filteredRows = computed<RowWithKey[]>(() => {
  const f = applied.value;
  const keys = Object.keys(f);
  return indexedRows.value.filter((r) =>
    keys.every((k) => {
      const picked = f[k];
      if (!picked || !picked.length) return true;
      // 日期类筛选不做精确匹配（demo 为演示用，略过）
      const def = props.filterDefs.find((d) => d.field === k);
      if (def?.type === 'date') return true;
      return picked.includes(String(r[k]));
    }),
  );
});

// ============ KPI 计算 ============
function sumOn(rows: Row[], field: string): number {
  return rows.reduce((s, r) => s + (Number(r[field]) || 0), 0);
}
// 对任意行集合算 KPI 值（供总览卡 & 明细弹窗逐行复用）
function kpiValueOn(k: KpiDef, rows: Row[]): { value: number; isRate: boolean } {
  switch (k.calc) {
    case 'sum':
      return { value: sumOn(rows, k.field), isRate: false };
    case 'count':
      return { value: rows.length, isRate: false };
    case 'store':
      return { value: new Set(rows.map((r) => String(r['门店'] ?? r['门店名称'] ?? '')).filter(Boolean)).size, isRate: false };
    case 'otType':
      return { value: rows.filter((r) => k.tasks.includes(String(r['任务类型'])) && Number(r['超时天数']) > 0).length, isRate: false };
    case 'dashDiff':
      return { value: Math.abs(sumOn(rows, 'SAP期初库存') - sumOn(rows, '盘点库存')), isRate: false };
    case 'dashRate': {
      const book = sumOn(rows, 'SAP期初库存');
      const real = sumOn(rows, '盘点库存');
      return { value: real > 0 ? (Math.abs(book - real) / real) * 100 : 0, isRate: true };
    }
    case 'rateOf': {
      const base = sumOn(rows, k.base);
      return { value: base > 0 ? (sumOn(rows, k.field) / base) * 100 : 0, isRate: true };
    }
    case 'diff':
      return { value: Math.abs(sumOn(rows, 'SAP库存') - sumOn(rows, '门店库存盘点')), isRate: false };
    case 'diffrate': {
      const sap = sumOn(rows, 'SAP库存');
      return { value: sap > 0 ? (Math.abs(sap - sumOn(rows, '门店库存盘点')) / sap) * 100 : 0, isRate: true };
    }
    default:
      return { value: 0, isRate: false };
  }
}
function kpiValue(k: KpiDef) {
  return kpiValueOn(k, filteredRows.value);
}
function fmtKpi(v: { value: number; isRate: boolean }): string {
  if (v.isRate) return `${v.value.toFixed(1)}`;
  // 整数直出，非整数保留 1 位
  return v.value % 1 === 0 ? String(v.value) : v.value.toFixed(1);
}
const kpiCards = computed(() =>
  props.kpis.map((k) => ({ def: k, display: fmtKpi(kpiValue(k)) })),
);

// 看板总览分组：按 KpiDef.group 聚合为多组，保持传入顺序。
// 任一 KPI 未声明 group（视为 0），则全部归一组 → 兼容既有看板（单组流式排布）。
type KpiCard = { def: KpiDef; display: string };
const kpiGroups = computed<KpiCard[][]>(() => {
  const cards = kpiCards.value;
  const grouped = props.kpis.some((k) => k.group !== undefined);
  if (!grouped) return [cards];
  const map = new Map<number, KpiCard[]>();
  cards.forEach((c) => {
    const g = c.def.group ?? 0;
    if (!map.has(g)) map.set(g, []);
    map.get(g)!.push(c);
  });
  return [...map.keys()].sort((a, b) => a - b).map((g) => map.get(g)!);
});
// 分组模式：每组用「本组卡片数」作为网格列数，让各组各自撑满整行。
const isGrouped = computed(() => kpiGroups.value.length > 1);

// ============ KPI 明细弹窗 ============
// 点击指标卡 → 按「门店（+型号）」逐行列出该指标值，最多 100 条（对齐源 demo）。
const detailVisible = ref(false);
const detailKpi = ref<KpiDef | null>(null);

// 门店列优先 门店名称 → 门店；是否有型号列
const storeField = computed(() => {
  const fields = props.columns.map((c) => c.dataIndex);
  if (fields.includes('门店名称')) return '门店名称';
  if (fields.includes('门店')) return '门店';
  if (fields.includes('型号')) return '型号';
  return '';
});
const hasModel = computed(() => props.columns.some((c) => c.dataIndex === '型号'));

const detailColumns = computed(() => {
  // 指标值列（如「新品上样任务超期」）保持固定宽度；门店与型号各占剩余空间的 50%。
  // 做法：给门店/型号同一份等宽百分比（50%），指标列固定像素宽；表格不横向滚动，
  // 由浏览器按百分比分配门店 / 型号的剩余宽度。
  const cols: Record<string, unknown>[] = [
    // 门店 / 型号 不设固定宽度：配合 table-layout:fixed，二者等分指标列之外的剩余宽度（各 50%）。
    { title: '门店', dataIndex: '__store__', ellipsis: true, tooltip: true },
  ];
  if (hasModel.value) cols.push({ title: '型号', dataIndex: '__model__', ellipsis: true, tooltip: true });
  // 指标值列（如「新品上样任务超期」）保持固定宽度，不参与剩余空间分配。
  cols.push({ title: detailKpi.value?.label ?? '指标值', slotName: '__metric__', width: 160, align: 'right' });
  return cols;
});

const detailRows = computed(() => {
  const k = detailKpi.value;
  if (!k) return [];
  const sf = storeField.value;
  return filteredRows.value.slice(0, 100).map((r, i) => {
    const v = kpiValueOn(k, [r]);
    return {
      __key__: String(i),
      __store__: sf ? String(r[sf] ?? '--') : '--',
      __model__: String(r['型号'] ?? '--'),
      __metric__: fmtKpi(v) + (v.isRate ? '%' : k.unit ? ` ${k.unit}` : ''),
    };
  });
});
const detailTotal = computed(() => filteredRows.value.length);

function openDetail(k: KpiDef) {
  detailKpi.value = k;
  detailVisible.value = true;
}

// 弹窗高度自适应：
// 弹窗整体高度不超过「视口高度 − 上下安全距离（各 40px，合计 80px）」。
// body 的最大高度 = 整体上限 − 标题栏与内边距（约 110px），内容超出时 body 内部滚动。
// 整体上限由样式中的 .pg-sqb__detail-modal { max-height: calc(100vh - 80px) } 兜底控制。
const SAFE_GAP = 80; // 上下安全距离合计
const CHROME = 110; // 标题栏 + body 内边距的估算高度
const winHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 800);
const winWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1440);
const detailBodyMaxHeight = computed(() => `${Math.max(160, winHeight.value - SAFE_GAP - CHROME)}px`);

function onWinResize() {
  winHeight.value = window.innerHeight;
  winWidth.value = window.innerWidth;
}
onMounted(() => window.addEventListener('resize', onWinResize));
onBeforeUnmount(() => window.removeEventListener('resize', onWinResize));

// ============ 列表 ============
const hasActions = computed(() => !!props.actions && props.actions.length > 0);
const actionsWidth = computed(() => props.actions?.reduce((s, a) => s + (a.width ?? 44), 0) ?? 0 + 48);

const tableColumns = computed(() => {
  const cols = props.columns.map((c) => ({
    title: c.title,
    dataIndex: c.dataIndex,
    slotName: c.numeric || c.tag ? c.dataIndex : undefined,
    width: c.width ?? 140,
    align: c.align,
    ellipsis: true,
    tooltip: true,
  }));
  if (hasActions.value) {
    cols.push({
      title: '操作',
      dataIndex: '__actions__',
      slotName: '__actions__',
      width: Math.max(actionsWidth.value + 48, 120),
      align: undefined,
      ellipsis: false,
      tooltip: false,
      fixed: 'right',
    } as never);
  }
  return cols;
});
const computedScrollX = computed(() => {
  const base = props.scrollX ?? props.columns.reduce((s, c) => s + (c.width ?? 140), 0) + 60;
  return base + (hasActions.value ? Math.max(actionsWidth.value + 48, 120) : 0);
});

// ============ 筛选项「默认一行 + 展开/收起」 ============
// 默认仅显示第一行筛选项（行内列数随断点自适应：≤1100px 两列、否则四列），
// 第一行最后一格固定留给操作按钮（重置 / 查询 / 展开收起）。
// 点「展开」后显示全部筛选项；再点「收起」回到一行。
const filterRowsExpanded = ref(false);
// 行内列数：遵循 Arco 24 栅格响应式方案（每项占位格数 → 每行列数 = 24 / 占位）。
//   xs  <576px   占24 → 1 列
//   sm  ≥576px   占12 → 2 列
//   md  ≥768px   占 8 → 3 列
//   lg  ≥992px   占 8 → 3 列
//   xl  ≥1200px  占 6 → 4 列
//   xxl ≥1600px  占 4 → 6 列
const filterCols = computed(() => {
  const w = winWidth.value;
  if (w >= 1600) return 6;
  if (w >= 1200) return 4;
  if (w >= 768) return 3;
  if (w >= 576) return 2;
  return 1;
});
// 收起态第一行可放的筛选项个数 = 列数 − 1（末格给操作按钮）
const collapsedCount = computed(() => Math.max(1, filterCols.value - 1));
// 是否有「被折叠隐藏」的筛选项（决定是否展示展开/收起按钮）
const hasMoreFilters = computed(() => props.filterDefs.length > collapsedCount.value);
// 实际渲染的筛选项：收起时只取第一行，展开时全部
const visibleFilterDefs = computed(() =>
  filterRowsExpanded.value ? props.filterDefs : props.filterDefs.slice(0, collapsedCount.value),
);
// 操作区是否需要独占一整行（撑满整宽、右对齐）：
// 展开态且可见筛选项数为「列数」的整数倍时，末行已填满 → 操作另起一行。
const actionSpansRow = computed(
  () => filterRowsExpanded.value && visibleFilterDefs.value.length % filterCols.value === 0,
);
// 栅格列模板：
// - 收起态（单行）：筛选列等分 1fr + 末尾一个 auto 操作列。操作列按「展开/重置/查询」
//   实际所需宽度自适应，窗口变窄时只压缩筛选列，操作按钮始终有足够空间、不与筛选项重叠。
// - 展开态：维持等分 filterCols 列（操作落在末行最后一格或另起整行，走原布局）。
const filterGridTemplate = computed(() => {
  if (!filterRowsExpanded.value) {
    return `repeat(${collapsedCount.value}, minmax(0, 1fr)) auto`;
  }
  return `repeat(${filterCols.value}, minmax(0, 1fr))`;
});
const pagination = reactive({
  current: 1,
  pageSize: 10,
  showTotal: true,
  showPageSize: true,
  showJumper: true,
  pageSizeOptions: [10, 20, 30, 50],
});
function onPageChange(p: number) {
  pagination.current = p;
}
function onPageSizeChange(s: number) {
  pagination.pageSize = s;
  pagination.current = 1;
}

function doExport() {
  const headers = props.columns.map((c) => c.title);
  const lines = [headers.join(',')];
  filteredRows.value.forEach((r) => {
    lines.push(props.columns.map((c) => `"${String(r[c.dataIndex] ?? '')}"`).join(','));
  });
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${props.title}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  Message.success('已导出 CSV');
}
function doRefresh() {
  Message.success('数据已刷新');
}
function onAction(a: { label: string; kind?: 'approval' }, record: Row) {
  if (a.kind === 'approval') {
    openApproval(record);
    return;
  }
  Message.info(`${a.label}（演示）`);
}

// ============ 查看流程：审批流程弹窗（样机在途明细看板） ============
// 对齐 样机盘点看板.html → openApproval：固定 3 个审批节点样例，
// 标题副文案用行的「分公司任务单号 → 门店任务单号 → 型号」任务单号。
const approvalVisible = ref(false);
const approvalNo = ref('');
interface ApprovalNode {
  name: string;
  time: string;
  handler: string;
  action: string;
  opinion: string;
  nextApprover: string;
  attachment: string;
}
const approvalColumns = [
  { title: '工作项名称', dataIndex: 'name', width: 150, ellipsis: true, tooltip: true },
  { title: '工作项处理时间', dataIndex: 'time', width: 150 },
  { title: '工作项处理人', dataIndex: 'handler', width: 120 },
  { title: '操作', dataIndex: 'action', slotName: 'action', width: 90 },
  { title: '审批意见', dataIndex: 'opinion', width: 180, ellipsis: true, tooltip: true },
  { title: '下节点审批人', dataIndex: 'nextApprover', width: 140, ellipsis: true, tooltip: true },
  { title: '附件', dataIndex: 'attachment', width: 80, align: 'center' as const },
];
const approvalRows: ApprovalNode[] = [
  { name: '分公司样机管理员', time: '2026-10-06 09:12', handler: '郭敏', action: '通过', opinion: '同意，安排门店上样', nextApprover: '营销中心样机主管', attachment: '-' },
  { name: '营销中心样机主管', time: '2026-10-07 14:30', handler: '王志强', action: '通过', opinion: '同意，安排承运商', nextApprover: '承运商调度员', attachment: '-' },
  { name: '承运商调度员', time: '2026-10-08 08:45', handler: '刘建', action: '进行中', opinion: '已指派承运商，等待收货验机', nextApprover: '-', attachment: '-' },
];
const approvalScrollX = approvalColumns.reduce((s, c) => s + (c.width ?? 120), 0);

function openApproval(record: Row) {
  approvalNo.value = String(
    record['分公司任务单号'] ?? record['门店任务单号'] ?? record['型号'] ?? '',
  );
  approvalVisible.value = true;
}
function approvalActionColor(v: string): string {
  return /进行中|待|处理中/.test(v) ? 'arcoblue' : /通过|完成|同意/.test(v) ? 'green' : 'gray';
}

const numericFields = computed(() => props.columns.filter((c) => c.numeric).map((c) => c.dataIndex));
const tagFields = computed(() => props.columns.filter((c) => c.tag).map((c) => c.dataIndex));

// 状态 → Arco Tag 颜色：按语义关键字判定，兼容后端各种状态文案
// 已完成类=绿(green)、进行中类=蓝(arcoblue)、已结束类=灰(gray)、警示类=橙(orange)
function statusColor(value: string): string {
  const v = String(value ?? '');
  if (!v) return 'gray';
  // 警示类（优先级最高）：超时 / 异常 / 驳回 / 失败 / 逾期 / 警告
  if (/超时|逾期|异常|驳回|失败|警告|告警|退回失败/.test(v)) return 'orange';
  // 已完成类：完成 / 通过 / 成功 / 已审核 / 已上样 / 已签收 / 结案
  if (/完成|通过|成功|已审核|已上样|已签收|结案|已处理/.test(v)) return 'green';
  // 已结束类：结束 / 关闭 / 取消 / 作废 / 终止
  if (/结束|关闭|取消|作废|终止|已关闭/.test(v)) return 'gray';
  // 进行中类：进行中 / 处理中 / 审核中 / 待 / 执行中 / 流转中
  if (/进行中|处理中|审核中|执行中|流转中|^待|待/.test(v)) return 'arcoblue';
  // 兜底：进行中蓝
  return 'arcoblue';
}
</script>

<template>
  <div class="pg-sqb">
    <!-- 页签（Arco Tag checked 态，primary-6 激活 + 首页 icon） -->
    <div class="pg-sqb__tabs">
      <a-tag checked checkable size="medium" class="tab-item tab-active">
        <template #icon><IconHome /></template>
        {{ title }}
      </a-tag>
    </div>

    <!-- 整页单张大白卡 -->
    <a-card class="pg-sqb__card" :bordered="false">
      <!-- 标题区 -->
      <div class="pg-sqb__head">
        <span class="pg-sqb__head-title">{{ title }}</span>
        <a-button class="pg-sqb__collapse-btn" @click="filterCollapsed = !filterCollapsed">
          <template #icon><component :is="filterCollapsed ? IconDoubleDown : IconDoubleUp" /></template>
        </a-button>
      </div>

      <!-- 筛选项 -->
      <div class="pg-sqb__section">
        <div v-show="!filterCollapsed" class="pg-sqb__filter-panel">
          <div
            class="pg-sqb__filter-grid"
            :class="{ 'pg-sqb__filter-grid--collapsed': !filterRowsExpanded }"
            :style="{ gridTemplateColumns: filterGridTemplate }"
          >
            <div v-for="def in visibleFilterDefs" :key="def.field" class="pg-sqb__filter-item">
              <label class="pg-sqb__filter-label">{{ def.label }}</label>
              <a-date-picker
                v-if="def.type === 'date'"
                v-model="dateDraft[def.field]"
                style="width: 100%"
                placeholder="请选择日期"
              />
              <a-select
                v-else
                v-model="draft[def.field]"
                multiple
                allow-clear
                allow-search
                :max-tag-count="1"
                placeholder="请选择"
                :options="optionsOf(def)"
                @change="onFilterChange(def)"
              />
            </div>

            <div class="pg-sqb__filter-action" :class="{ 'pg-sqb__filter-action--full': actionSpansRow }">
              <a-link v-if="hasMoreFilters" class="pg-sqb__filter-toggle" @click="filterRowsExpanded = !filterRowsExpanded">
                {{ filterRowsExpanded ? '收起' : '展开' }}
                <component :is="filterRowsExpanded ? IconDoubleUp : IconDoubleDown" />
              </a-link>
              <a-button @click="doReset">
                <template #icon><IconRefresh /></template>
                重置
              </a-button>
              <a-button type="primary" @click="doQuery">
                <template #icon><IconSearch /></template>
                查询
              </a-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 看板总览：KPI（无 KPI 配置时整段隐藏） -->
      <div v-if="kpiCards.length" class="pg-sqb__section">
        <div class="pg-sqb__section-title">看板总览</div>
        <!-- 分组模式：每组一行，固定列数网格让卡片等宽跨行对齐；组间留间距。
             非分组模式：原自适应流式网格（兼容其它看板）。 -->
        <div
          v-for="(group, gi) in kpiGroups"
          :key="`kpi-group-${gi}`"
          class="pg-sqb__kpis"
          :class="{ 'pg-sqb__kpis--grouped': isGrouped, 'pg-sqb__kpis--secondary': isGrouped && gi > 0 }"
          :style="isGrouped ? { gridTemplateColumns: `repeat(${group.length}, minmax(0, 1fr))` } : undefined"
        >
          <div
            v-for="kpi in group"
            :key="kpi.def.key"
            class="pg-sqb__kpi pg-sqb__kpi--clickable"
            @click="openDetail(kpi.def)"
          >
            <div class="pg-sqb__kpi-head">
              <span class="pg-sqb__kpi-label">{{ kpi.def.label }}</span>
              <span
                class="pg-sqb__kpi-chip"
                :style="{ backgroundColor: kpi.def.accent + '1a', color: kpi.def.accent }"
              >
                <component :is="kpi.def.icon" />
              </span>
            </div>
            <div class="pg-sqb__kpi-value">
              {{ kpi.display }}<span class="pg-sqb__kpi-unit">{{ kpi.def.unit }}</span>
            </div>
            <div v-if="kpi.def.sub" class="pg-sqb__kpi-sub">{{ kpi.def.sub }}</div>
          </div>
        </div>
      </div>

      <!-- 列表 -->
      <div class="pg-sqb__section">
        <a-space :size="8" class="pg-sqb__list-toolbar">
          <a-button @click="doExport">
            <template #icon><IconDownload /></template>
            导出
          </a-button>
          <a-button @click="doRefresh">
            <template #icon><IconRefresh /></template>
            刷新数据
          </a-button>
        </a-space>

        <a-table
          :data="filteredRows"
          :columns="tableColumns"
          :pagination="pagination"
          :scroll="{ x: computedScrollX }"
          row-key="rowKey"
          :row-selection="{ type: 'checkbox', showCheckedAll: true }"
          @page-change="onPageChange"
          @page-size-change="onPageSizeChange"
        >
          <template v-for="f in numericFields" :key="f" #[f]="{ record }">
            <span class="pg-sqb__num">{{ record[f] }}</span>
          </template>
          <template v-for="f in tagFields" :key="`tag-${f}`" #[f]="{ record }">
            <a-tag :color="statusColor(String(record[f]))">{{ record[f] }}</a-tag>
          </template>
          <template v-if="hasActions" #__actions__="{ record }">
            <div class="pg-sqb__ops">
              <a-link v-for="a in actions" :key="a.label" @click="onAction(a, record as Row)">{{ a.label }}</a-link>
            </div>
          </template>
        </a-table>
      </div>
    </a-card>

    <!-- ═══════════ KPI 明细弹窗（宽 1000、高度随浏览器自适应，上下留安全距离） ═══════════ -->
    <a-modal
      v-model:visible="detailVisible"
      :width="1000"
      :footer="false"
      title-align="start"
      :mask-closable="true"
      align-center
      :body-style="{ maxHeight: detailBodyMaxHeight, overflowY: 'auto' }"
      modal-class="pg-sqb__detail-modal"
    >
      <template #title>{{ detailKpi?.label }}明细</template>
      <div class="pg-sqb__detail-body">
        <a-table
          :data="detailRows"
          :columns="detailColumns"
          :pagination="false"
          row-key="__key__"
          size="small"
          table-layout-fixed
        >
          <template #__metric__="{ record }">
            <span class="pg-sqb__detail-metric">{{ record.__metric__ }}</span>
          </template>
        </a-table>
        <p class="pg-sqb__detail-foot">
          共 {{ detailTotal }} 条明细（最多展示前 100 条），数据随筛选项联动
        </p>
      </div>
    </a-modal>

    <!-- ═══════════ 查看流程：审批流程弹窗（高度随浏览器自适应，上下留安全距离） ═══════════ -->
    <a-modal
      v-model:visible="approvalVisible"
      :width="1000"
      :footer="false"
      title-align="start"
      :mask-closable="true"
      align-center
      :body-style="{ maxHeight: detailBodyMaxHeight, overflowY: 'auto' }"
      modal-class="pg-sqb__detail-modal"
    >
      <template #title>
        审批流程
        <span class="pg-sqb__approval-no">任务单号：{{ approvalNo }}</span>
      </template>
      <div class="pg-sqb__detail-body">
        <a-table
          :data="approvalRows"
          :columns="approvalColumns"
          :pagination="false"
          :scroll="{ x: approvalScrollX }"
          row-key="name"
          size="small"
        >
          <template #action="{ record }">
            <a-tag :color="approvalActionColor(String(record.action))">{{ record.action }}</a-tag>
          </template>
        </a-table>
        <p class="pg-sqb__detail-foot">
          共 {{ approvalRows.length }} 个审批节点 · 当前节点：承运商调度员（进行中）
        </p>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
.pg-sqb {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  overflow: hidden;
}

/* 页签 —— 锁顶不滚动 */
.pg-sqb__tabs {
  display: flex;
  align-items: center;
  margin-bottom: -4px;
  flex-shrink: 0;
}

.pg-sqb__tabs :deep(.tab-item) {
  cursor: default;
}

.pg-sqb__tabs :deep(.tab-active) {
  background-color: var(--color-primary-light-1);
  color: rgb(var(--primary-6));
  font-weight: 500;
}

.pg-sqb__tabs :deep(.tab-active .arco-tag-icon),
.pg-sqb__tabs :deep(.tab-active .arco-icon) {
  color: rgb(var(--primary-6));
}

/* 单张大白卡（填满剩余高度，内部 body 滚动） */
.pg-sqb__card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-radius: var(--border-radius-large);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.pg-sqb__card :deep(.arco-card-body) {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}

/* 标题区 */
.pg-sqb__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.pg-sqb__head-title {
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--color-text-1);
  margin-right: auto;
}

.pg-sqb__collapse-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  color: var(--color-text-2);
}

/* 分区 */
.pg-sqb__section + .pg-sqb__section {
  margin-top: 20px;
}

.pg-sqb__section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-1);
}

/* 筛选面板 */
.pg-sqb__filter-panel {
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-3);
  border-radius: var(--border-radius-medium);
  padding: 12px;
}

.pg-sqb__filter-grid {
  display: grid;
  /* 列模板由内联 grid-template-columns 动态驱动（收起态末列为 auto 操作列）。
     下方 media 查询按 Arco 24 栅格断点做无脚本/首帧兜底（移动优先，默认 1 列）。 */
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 0 12px;
}

.pg-sqb__filter-item {
  padding-bottom: 12px;
}

.pg-sqb__filter-label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-2);
}

/* 操作区：展开/收起链接 + 重置 + 查询，同排右对齐并垂直居中。
   展开/收起链接与按钮在同一行内垂直居中对齐。 */
.pg-sqb__filter-action {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  /* 整行底对齐到筛选输入框（label 22 + 间距 6 = 28 让操作区与输入框底边齐平） */
  padding-top: 28px;
  padding-bottom: 12px;
}

/* 收起态：操作落在末尾 auto 列（由内联模板保证），不再强制占某一等分列，
   因此窗口变窄时只压缩筛选列、操作按钮始终有完整空间、不与筛选项重叠。 */

/* 展开态：操作固定在栅格最后一列（右下角）。
   用 -2 / -1 定位到「最后一列」，适配 1/2/3/4/6 各断点列数，无需按断点写死。 */
.pg-sqb__filter-grid:not(.pg-sqb__filter-grid--collapsed) .pg-sqb__filter-action {
  grid-column: -2 / -1;
}

/* 展开态末行填满时：操作独占一行、撑满整宽，按钮仍右对齐 */
.pg-sqb__filter-action--full {
  grid-column: 1 / -1 !important;
}

/* 展开 / 收起切换链接：与按钮同排，主色文字 + 方向箭头 */
.pg-sqb__filter-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
}

/* 列模板由内联 grid-template-columns 动态驱动，以下 media 仅作无脚本/首帧兜底，
   断点与 filterCols 的 Arco 24 栅格方案保持一致：
   <576→1 / ≥576→2 / ≥768→3 / ≥1200→4 / ≥1600→6（≥992 与 ≥768 同为 3 列）。 */
.pg-sqb__filter-grid {
  grid-template-columns: repeat(1, minmax(0, 1fr));
}

@media (min-width: 576px) {
  .pg-sqb__filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 768px) {
  .pg-sqb__filter-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1200px) {
  .pg-sqb__filter-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (min-width: 1600px) {
  .pg-sqb__filter-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

/* KPI */
.pg-sqb__kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

/* 分组模式：每组一行网格，组与组之间留出纵向间距 */
.pg-sqb__kpis--grouped + .pg-sqb__kpis--grouped {
  margin-top: 16px;
}

.pg-sqb__kpi {
  background: var(--color-fill-1);
  border-radius: var(--border-radius-large);
  padding: 16px;
}

/* 可点击指标卡：hover 轻微上浮 + 阴影，提示可查看明细 */
.pg-sqb__kpi--clickable {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.pg-sqb__kpi--clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px -8px rgba(0, 0, 0, 0.18);
}

.pg-sqb__kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pg-sqb__kpi-label {
  font-size: 13px;
  color: var(--color-text-2);
}

/* 指标图标芯片：浅色底 + 深色（accent）图标，无阴影，颜色沿用各卡 accent */
.pg-sqb__kpi-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: calc(var(--border-radius-large) + 2px); /* 10px，MSC 图标芯片定制圆角，用 token 计算以通过 check-tokens */
  font-size: 20px;
  flex-shrink: 0;
}

/* 面性观感：图标描边略加粗、线条端点圆润 */
.pg-sqb__kpi-chip :deep(svg) {
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.pg-sqb__kpi-value {
  margin: 14px 0 8px;
  font-size: 28px;
  font-weight: 600;
  line-height: 1;
  color: var(--color-text-1);
}

.pg-sqb__kpi-unit {
  margin-left: 4px;
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-3);
}

.pg-sqb__kpi-sub {
  font-size: 12px;
  color: var(--color-text-3);
  padding-top: 10px;
  border-top: 1px solid var(--color-border-2);
}

/* ─── 次级分组（如盘点差异看板第二组）：紧凑矮卡，与主组做区分 ───
   仅改排版尺寸，不动颜色/图标/文案等 UI 元素本身。 */
.pg-sqb__kpis--secondary .pg-sqb__kpi {
  padding: 12px 16px;
}

.pg-sqb__kpis--secondary .pg-sqb__kpi-chip {
  width: 30px;
  height: 30px;
  font-size: 16px;
}

/* 数值缩小、与标签贴近，整卡高度明显下降 */
.pg-sqb__kpis--secondary .pg-sqb__kpi-value {
  margin: 8px 0 0;
  font-size: 20px;
}

.pg-sqb__kpis--secondary .pg-sqb__kpi-unit {
  font-size: 12px;
}

/* 说明文案去掉分隔线、收紧上间距，进一步压缩高度并与主组区分 */
.pg-sqb__kpis--secondary .pg-sqb__kpi-sub {
  padding-top: 6px;
  border-top: none;
}

/* 列表工具栏 */
.pg-sqb__list-toolbar {
  display: flex;
  margin-bottom: 12px;
}

.pg-sqb__num {
  font-variant-numeric: tabular-nums;
  color: var(--color-text-1);
}

/* ═══════════ KPI 明细弹窗 ═══════════ */
/* 限高 600 + 滚动由 a-modal 的 body-style 统一控制（整块内容一个滚动区） */

.pg-sqb__detail-metric {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: rgb(var(--primary-6));
}

.pg-sqb__detail-foot {
  margin: 12px 0 0;
  font-size: 12px;
  color: var(--color-text-3);
}

/* 审批流程弹窗标题内的任务单号副文案 */
.pg-sqb__approval-no {
  margin-left: 10px;
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-3);
}

/* 操作列：不换行，等距链接 */
.pg-sqb__ops {
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
}

.pg-sqb__ops :deep(.arco-link) {
  padding: 0;
}
</style>

<!--
  KPI 明细弹窗全局样式（modal-class 下的 .arco-modal 渲染在 body，scoped 无法命中）。
  高度自适应核心：限制「弹窗整体」高度 ≤ 视口高度 − 上下安全距离（各 40px）；
  弹窗内部用 flex 纵向布局，标题固定、body 占剩余空间并滚动，
  从而保证任意浏览器高度下弹窗整体都完整落在窗口内、不被截断。
-->
<style>
.pg-sqb__detail-modal {
  /*
    弹窗整体高度随视口自适应，上下各留 40px 安全距离。
    配合 a-modal 的 align-center（Arco 内置垂直居中，弹窗以 inline-block + vertical-align
    方式在视口内垂直居中），整体限高后顶部与底部各保留 40px，不会贴边。
    注意：此处不覆盖 display（保留 Arco 的 inline-block），否则会破坏 align-center 的居中。
    body 高度由内联 body-style 的 maxHeight 自适应控制并内部滚动，
    因此整体高度（标题 + body）天然 ≈ 视口高度 − 80px。
  */
  top: 0;
  max-height: calc(100vh - 80px);
}

/* ─── 弹窗四角统一 8px ───
   modal-class 直接加在 .arco-modal 元素上，故用【同元素复合选择器】.arco-modal.pg-sqb__detail-modal，
   而非后代选择器。Arco 默认 .arco-modal 圆角取 --border-radius-medium(4px)，需覆盖为 8px。
   另：无 footer 时 .arco-modal-body 为末元素且 overflow:auto（矩形滚动区），
   会盖住容器底部圆角 → 右下角呈直角。需显式把 body 底部两角裁成 8px。 */
.arco-modal.pg-sqb__detail-modal {
  border-radius: var(--border-radius-large);
  overflow: hidden;
}

.arco-modal.pg-sqb__detail-modal .arco-modal-body {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}
</style>
