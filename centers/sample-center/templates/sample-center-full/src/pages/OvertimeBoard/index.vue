<script setup lang="ts">
/**
 * 样机任务类型异常超时看板
 * 数据/字段/KPI 来源：样机盘点看板.html → BOARDS.overtime。UI 复用 BoardShell（以样机数量看板为准）。
 */
import BoardShell, { type FilterDef, type KpiDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import { IconBookmark, IconOldVersion, IconFileProtect, IconAlert } from '@arco-iconbox/vue-pangea-mobile';
import rows from './data.json';

const PALETTE = { teal: '#00aaa6', gold: '#f7ba1e', red: '#f53f3f', purple: '#722ed1' };

const filterDefs: FilterDef[] = [
  { field: '开始日期', label: '开始日期', type: 'date' },
  { field: '结束日期', label: '结束日期', type: 'date' },
  { field: '品类大类', label: '品类大类', cascadeTo: '物料组' } as FilterDef,
  { field: '物料组', label: '物料组', cascadeFrom: '品类大类' },
  { field: '营销中心', label: '营销中心' },
  { field: '办事处', label: '办事处', cascadeFrom: '营销中心' },
  { field: '门店', label: '门店', cascadeFrom: '办事处' },
  { field: '任务类型', label: '任务类型' },
  { field: '型号', label: '型号' },
  { field: '是否铺借', label: '是否铺借样机', default: ['是'], options: ['是'] },
];

const kpis: KpiDef[] = [
  { key: 't1', label: '新品上样任务超期', sub: '新品上样任务超时数', unit: '个', accent: PALETTE.teal, icon: IconBookmark, calc: 'otType', tasks: ['新品上样任务', '初始化上样任务', '重复上样任务'] },
  { key: 't2', label: '撤样调拨超期', sub: '撤样调拨任务超时数', unit: '个', accent: PALETTE.gold, icon: IconOldVersion, calc: 'otType', tasks: ['撤样调拨'] },
  { key: 't3', label: '正品样机退回超期', sub: '正品样机退回任务超时数', unit: '个', accent: PALETTE.red, icon: IconFileProtect, calc: 'otType', tasks: ['正品样机退回'] },
  { key: 't4', label: '残次样机退回超期', sub: '残次样机退回任务超时数', unit: '个', accent: PALETTE.purple, icon: IconAlert, calc: 'otType', tasks: ['残次样机退回'] },
];

const columns: ColumnDef[] = [
  { title: '品类大类', dataIndex: '品类大类', width: 96 },
  { title: '物料组', dataIndex: '物料组', width: 110 },
  { title: '营销中心', dataIndex: '营销中心', width: 120 },
  { title: '办事处', dataIndex: '办事处', width: 180 },
  { title: '门店', dataIndex: '门店', width: 180 },
  { title: '型号', dataIndex: '型号', width: 160 },
  { title: '任务类型', dataIndex: '任务类型', width: 130 },
  { title: '门店任务状态', dataIndex: '门店任务状态', width: 130 },
  { title: '工作项名称', dataIndex: '工作项名称', width: 150 },
  { title: '工作项处理人', dataIndex: '工作项处理人', width: 120 },
  { title: '超时天数', dataIndex: '超时天数', width: 100, align: 'left', numeric: true },
  { title: '状态', dataIndex: '状态', width: 100, tag: true },
];
</script>

<template>
  <BoardShell
    title="样机任务类型异常超时看板"
    :filter-defs="filterDefs"
    :kpis="kpis"
    :columns="columns"
    :rows="rows as Row[]"
  />
</template>
