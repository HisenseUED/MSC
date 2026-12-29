<script setup lang="ts">
/**
 * 样机数量看板
 * 数据/字段/KPI 来源：样机盘点看板.html → BOARDS.quantity。UI 复用 BoardShell（看板 UI 标准）。
 */
import BoardShell, { type FilterDef, type KpiDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import {
  IconStorage,
  IconBookmark,
  IconShoppingCart,
  IconOldVersion,
  IconArchive,
} from '@arco-iconbox/vue-pangea-mobile';
import { SAMPLE_ROWS } from './mock';

const PALETTE = { teal: '#00aaa6', blue: '#165dff', purple: '#722ed1', gold: '#f7ba1e', green: '#00b42a' };

const filterDefs: FilterDef[] = [
  { field: '月份', label: '月份' },
  { field: '品类大类', label: '品类大类', cascadeTo: '物料组' } as FilterDef,
  { field: '物料组', label: '物料组', cascadeFrom: '品类大类' },
  { field: '营销中心', label: '营销中心', cascadeTo: '办事处' } as FilterDef,
  { field: '办事处', label: '办事处', cascadeFrom: '营销中心' },
  { field: '门店', label: '门店', cascadeFrom: '办事处' },
  { field: '型号', label: '型号' },
  { field: '是否铺借', label: '是否铺借样机', default: ['是'], options: ['是'] },
];

const kpis: KpiDef[] = [
  { key: 's1', label: '样机期初库存', sub: '期初样机数量（SAP ZMM025）', unit: '台', accent: PALETTE.teal, icon: IconStorage, calc: 'sum', field: '期初库存' },
  { key: 's2', label: '样机上样数量', sub: '当月上样累计（SAP ZMM025）', unit: '台', accent: PALETTE.blue, icon: IconBookmark, calc: 'sum', field: '上样数量' },
  { key: 's3', label: '样机销售数量', sub: '分公司销售任务已完成', unit: '台', accent: PALETTE.purple, icon: IconShoppingCart, calc: 'sum', field: '销售数量' },
  { key: 's4', label: '样机撤样数量', sub: '正品/残次退回已完成', unit: '台', accent: PALETTE.gold, icon: IconOldVersion, calc: 'sum', field: '撤样数量' },
  { key: 's5', label: '目前样机数量', sub: '目前样机数量（SAP ZMM025）', unit: '台', accent: PALETTE.green, icon: IconArchive, calc: 'sum', field: '当前库存' },
];

const columns: ColumnDef[] = [
  { title: '品类大类', dataIndex: '品类大类', width: 96 },
  { title: '物料组', dataIndex: '物料组', width: 110 },
  { title: '营销中心', dataIndex: '营销中心', width: 120 },
  { title: '办事处', dataIndex: '办事处', width: 180 },
  { title: '门店', dataIndex: '门店', width: 180 },
  { title: '型号', dataIndex: '型号', width: 170 },
  { title: '样机期初库存', dataIndex: '期初库存', width: 116, align: 'left', numeric: true },
  { title: '样机上样数量', dataIndex: '上样数量', width: 116, align: 'left', numeric: true },
  { title: '样机销售数量', dataIndex: '销售数量', width: 116, align: 'left', numeric: true },
  { title: '样机撤样数量', dataIndex: '撤样数量', width: 116, align: 'left', numeric: true },
  { title: '目前样机数量', dataIndex: '当前库存', width: 116, align: 'left', numeric: true },
];
</script>

<template>
  <BoardShell
    title="样机数量看板"
    :filter-defs="filterDefs"
    :kpis="kpis"
    :columns="columns"
    :rows="SAMPLE_ROWS as unknown as Row[]"
  />
</template>
