<script setup lang="ts">
/**
 * 样机异常订单看板
 * 数据/字段/KPI 来源：样机盘点看板.html → BOARDS.abnormal。UI 复用 BoardShell。
 */
import BoardShell, { type FilterDef, type KpiDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import { IconShop, IconInfoCircle, IconException } from '@arco-iconbox/vue-pangea-mobile';
import rows from './data.json';

const PALETTE = { teal: '#00aaa6', red: '#f53f3f', gold: '#f7ba1e' };

const filterDefs: FilterDef[] = [
  { field: '渠道', label: '渠道' },
  { field: '分公司', label: '分公司' },
  { field: '门店', label: '门店' },
  { field: '品类大类', label: '品类大类', cascadeTo: '物料组' } as FilterDef,
  { field: '物料组', label: '物料组', cascadeFrom: '品类大类' },
  { field: '型号', label: '型号' },
  { field: '异常原因', label: '异常订单原因' },
];

const kpis: KpiDef[] = [
  { key: 'o3', label: '涉及门店', sub: '异常订单门店数', unit: '家', accent: PALETTE.teal, icon: IconShop, calc: 'store' },
  { key: 'o1', label: '异常订单数', sub: 'BHO 待提交异常订单', unit: '单', accent: PALETTE.red, icon: IconInfoCircle, calc: 'count' },
  { key: 'o2', label: '异常数量合计', sub: '异常数量之和', unit: '台', accent: PALETTE.gold, icon: IconException, calc: 'sum', field: '异常数量' },
];

const columns: ColumnDef[] = [
  { title: '订单生成日期', dataIndex: '订单生成日期', width: 130 },
  { title: '订单类型', dataIndex: '订单类型', width: 110 },
  { title: '门店', dataIndex: '门店', width: 180 },
  { title: '分公司', dataIndex: '分公司', width: 120 },
  { title: '办事处', dataIndex: '办事处', width: 180 },
  { title: '渠道', dataIndex: '渠道', width: 100 },
  { title: '所属商家', dataIndex: '所属商家', width: 120 },
  { title: '品类大类', dataIndex: '品类大类', width: 96 },
  { title: '物料组', dataIndex: '物料组', width: 110 },
  { title: '型号', dataIndex: '型号', width: 160 },
  { title: '异常数量', dataIndex: '异常数量', width: 100, align: 'left', numeric: true },
  { title: '异常原因', dataIndex: '异常原因', width: 160 },
];
</script>

<template>
  <BoardShell
    title="样机异常订单看板"
    :filter-defs="filterDefs"
    :kpis="kpis"
    :columns="columns"
    :rows="rows as Row[]"
  />
</template>
