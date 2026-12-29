<script setup lang="ts">
/**
 * 样机盘点差异看板
 * 数据/字段/KPI 来源：样机盘点看板.html → BOARDS.dashboard。UI 复用 BoardShell。
 */
import BoardShell, { type FilterDef, type KpiDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import {
  IconStorage,
  IconScan,
  IconSwap,
  IconPercentage,
  IconBarChart,
  IconLineChart,
  IconPieChart,
} from '@arco-iconbox/vue-pangea-mobile';
import rows from './data.json';

const PALETTE = {
  teal: '#00aaa6',
  blue: '#165dff',
  gold: '#f7ba1e',
  red: '#f53f3f',
  purple: '#722ed1',
  green: '#00b42a',
  pink: '#f5319d',
};

const filterDefs: FilterDef[] = [
  { field: '营销中心', label: '营销中心', cascadeTo: '分公司' } as FilterDef,
  { field: '分公司', label: '分公司', cascadeFrom: '营销中心' },
  { field: '办事处', label: '办事处', cascadeFrom: '分公司' },
  { field: '门店名称', label: '门店', cascadeFrom: '办事处' },
  { field: '品类大类', label: '品类大类', cascadeTo: '物料组' } as FilterDef,
  { field: '物料组', label: '物料组', cascadeFrom: '品类大类' },
  { field: '型号', label: '型号' },
  { field: '是否铺借', label: '是否铺借样机', default: ['是'], options: ['是'] },
];

const kpis: KpiDef[] = [
  { key: 'd1', label: '账面SAP数', sub: 'SAP期初库存之和', unit: '台', accent: PALETTE.teal, icon: IconStorage, calc: 'sum', field: 'SAP期初库存', group: 1 },
  { key: 'd2', label: '实际盘点数', sub: '盘点库存之和', unit: '台', accent: PALETTE.blue, icon: IconScan, calc: 'sum', field: '盘点库存', group: 1 },
  { key: 'd3', label: '盘点差异数', sub: '|账面 − 实际|', unit: '台', accent: PALETTE.gold, icon: IconSwap, calc: 'dashDiff', group: 1 },
  { key: 'd4', label: '盘点差异率', sub: '差异 / 盘点库存', unit: '%', accent: PALETTE.red, icon: IconPercentage, calc: 'dashRate', group: 1 },
  { key: 'd5', label: '考核差异率', sub: '考核差异 / 期初', unit: '%', accent: PALETTE.purple, icon: IconBarChart, calc: 'rateOf', field: '考核差异', base: 'SAP期初库存', group: 2 },
  { key: 'd6', label: '跨月差异率', sub: '跨月差异 / 期初', unit: '%', accent: PALETTE.green, icon: IconLineChart, calc: 'rateOf', field: '跨月差异数', base: 'SAP期初库存', group: 2 },
  { key: 'd7', label: '联网差异率', sub: '联网差异 / 期初', unit: '%', accent: PALETTE.pink, icon: IconPieChart, calc: 'rateOf', field: '联网差异', base: 'SAP期初库存', group: 2 },
];

const columns: ColumnDef[] = [
  { title: '营销中心', dataIndex: '营销中心', width: 110 },
  { title: '分公司', dataIndex: '分公司', width: 120 },
  { title: '办事处', dataIndex: '办事处', width: 180 },
  { title: '所属商家编码', dataIndex: '所属商家编码', width: 120 },
  { title: '所属商家名称', dataIndex: '所属商家名称', width: 120 },
  { title: '门店编码', dataIndex: '门店编码', width: 110 },
  { title: '门店名称', dataIndex: '门店名称', width: 180 },
  { title: '导购员', dataIndex: '导购员', width: 110 },
  { title: '业务经理', dataIndex: '业务经理', width: 110 },
  { title: '品类大类', dataIndex: '品类大类', width: 96 },
  { title: '物料组', dataIndex: '物料组', width: 110 },
  { title: '型号', dataIndex: '型号', width: 160 },
  { title: 'SAP期初库存', dataIndex: 'SAP期初库存', width: 110, align: 'left', numeric: true },
  { title: '盘点库存', dataIndex: '盘点库存', width: 100, align: 'left', numeric: true },
  { title: '盘点差异', dataIndex: '盘点差异', width: 100, align: 'left', numeric: true },
  { title: '盘点差异率', dataIndex: '盘点差异率', width: 110, align: 'left' },
  { title: '考核差异', dataIndex: '考核差异', width: 100, align: 'left', numeric: true },
  { title: '考核差异率', dataIndex: '考核差异率', width: 110, align: 'left' },
  { title: '上月差异', dataIndex: '上月差异', width: 100, align: 'left', numeric: true },
  { title: '跨月差异数', dataIndex: '跨月差异数', width: 110, align: 'left', numeric: true },
  { title: '跨月差异率', dataIndex: '跨月差异率', width: 110, align: 'left' },
  { title: '盘点库存-联网', dataIndex: '盘点库存-联网', width: 120, align: 'left', numeric: true },
  { title: '联网差异', dataIndex: '联网差异', width: 100, align: 'left', numeric: true },
  { title: '联网差异率', dataIndex: '联网差异率', width: 110, align: 'left' },
  { title: '盘点方式', dataIndex: '盘点方式', width: 110 },
  { title: 'SAP实时库存', dataIndex: 'SAP实时库存', width: 110, align: 'left', numeric: true },
  { title: '跟踪差异', dataIndex: '跟踪差异', width: 100, align: 'left', numeric: true },
  { title: '跟踪差异率', dataIndex: '跟踪差异率', width: 110, align: 'left' },
];
</script>

<template>
  <BoardShell
    title="样机盘点差异看板"
    :filter-defs="filterDefs"
    :kpis="kpis"
    :columns="columns"
    :rows="rows as Row[]"
  />
</template>
