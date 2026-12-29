<script setup lang="ts">
/**
 * SAP及样机系统库存差异看板
 * 数据/字段/KPI 来源：样机盘点看板.html → BOARDS.entrydiff。UI 复用 BoardShell。
 */
import BoardShell, { type FilterDef, type KpiDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import { IconStorage, IconArchive, IconSwap, IconPercentage } from '@arco-iconbox/vue-pangea-mobile';
import rows from './data.json';

const PALETTE = { teal: '#00aaa6', blue: '#165dff', gold: '#f7ba1e', red: '#f53f3f' };

const filterDefs: FilterDef[] = [
  { field: '月份', label: '日期' },
  { field: '品类大类', label: '品类大类', cascadeTo: '物料组' } as FilterDef,
  { field: '物料组', label: '物料组', cascadeFrom: '品类大类' },
  { field: '营销中心', label: '营销中心', cascadeTo: '办事处' } as FilterDef,
  { field: '办事处', label: '办事处', cascadeFrom: '营销中心' },
  { field: '商家名称', label: '商家' },
  { field: '门店名称', label: '门店', cascadeFrom: '办事处' },
  { field: '业务经理', label: '业务经理' },
  { field: '导购员', label: '导购员' },
  { field: '型号', label: '型号' },
  { field: '物料号', label: '物料号' },
  { field: '是否铺借', label: '是否铺借样机', default: ['是'], options: ['是'] },
];

const kpis: KpiDef[] = [
  { key: 'e1', label: 'SAP库存数', sub: 'SAP库存数之和', unit: '台', accent: PALETTE.teal, icon: IconStorage, calc: 'sum', field: 'SAP库存' },
  { key: 'e2', label: '样机系统库存数', sub: '样机系统库存数之和', unit: '台', accent: PALETTE.blue, icon: IconArchive, calc: 'sum', field: '门店库存盘点' },
  { key: 'e3', label: '系统差异数', sub: '|SAP库存数 - 样机系统库存数|', unit: '台', accent: PALETTE.gold, icon: IconSwap, calc: 'diff' },
  { key: 'e4', label: '系统差异率', sub: '系统差异数 / SAP库存数', unit: '%', accent: PALETTE.red, icon: IconPercentage, calc: 'diffrate' },
];

const columns: ColumnDef[] = [
  { title: '营销中心', dataIndex: '营销中心', width: 110 },
  { title: '办事处', dataIndex: '办事处', width: 180 },
  { title: '商家名称', dataIndex: '商家名称', width: 120 },
  { title: '门店名称', dataIndex: '门店名称', width: 180 },
  { title: '导购员', dataIndex: '导购员', width: 110 },
  { title: '业务经理', dataIndex: '业务经理', width: 110 },
  { title: '品类大类', dataIndex: '品类大类', width: 96 },
  { title: '物料组', dataIndex: '物料组', width: 110 },
  { title: '型号', dataIndex: '型号', width: 160 },
  { title: '任务类型', dataIndex: '任务类型', width: 130 },
  { title: '任务状态', dataIndex: '任务状态', width: 110, tag: true },
  { title: 'SAP库存', dataIndex: 'SAP库存', width: 100, align: 'left', numeric: true },
  { title: '门店库存盘点', dataIndex: '门店库存盘点', width: 120, align: 'left', numeric: true },
  { title: '系统差异数', dataIndex: '系统差异数', width: 110, align: 'left', numeric: true },
  { title: '系统差异率', dataIndex: '系统差异率', width: 110, align: 'left' },
];
</script>

<template>
  <BoardShell
    title="SAP及样机系统库存差异看板"
    :filter-defs="filterDefs"
    :kpis="kpis"
    :columns="columns"
    :rows="rows as Row[]"
  />
</template>
