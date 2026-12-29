<script setup lang="ts">
/**
 * 盘点差异报表（样机报表查询）
 * 数据/字段来源：样机盘点看板.html → BOARDS.dashboardReport。无 KPI。UI 复用 BoardShell。
 */
import BoardShell, { type FilterDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import rows from './data.json';

const filterDefs: FilterDef[] = [
  { field: '营销中心', label: '营销中心', cascadeTo: '分公司' } as FilterDef,
  { field: '分公司', label: '分公司', cascadeFrom: '营销中心' },
  { field: '办事处', label: '办事处', cascadeFrom: '分公司' },
  { field: '门店名称', label: '门店', cascadeFrom: '办事处' },
  { field: '物料组', label: '物料组', cascadeTo: '型号' } as FilterDef,
  { field: '型号', label: '型号', cascadeFrom: '物料组' },
];

const columns: ColumnDef[] = [
  { title: '营销中心', dataIndex: '营销中心', width: 110 },
  { title: '分公司', dataIndex: '分公司', width: 120 },
  { title: '办事处', dataIndex: '办事处', width: 180 },
  { title: '所属商家编码', dataIndex: '所属商家编码', width: 120 },
  { title: '所属商家名称', dataIndex: '所属商家名称', width: 120 },
  { title: '门店编码', dataIndex: '门店编码', width: 110 },
  { title: '门店名称', dataIndex: '门店名称', width: 180 },
  { title: '门店合作状态', dataIndex: '门店合作状态', width: 120 },
  { title: '盘点类型', dataIndex: '盘点类型', width: 110 },
  { title: '导购员', dataIndex: '导购员', width: 110 },
  { title: '业务经理', dataIndex: '业务经理', width: 110 },
  { title: '任务下发时间', dataIndex: '任务下发时间', width: 170 },
  { title: '门店盘点时间', dataIndex: '门店盘点时间', width: 170 },
  { title: '物资岗确认时间', dataIndex: '物资岗确认时间', width: 170 },
  { title: '品类大类', dataIndex: '品类大类', width: 96 },
  { title: '物料组', dataIndex: '物料组', width: 110 },
  { title: '型号', dataIndex: '型号', width: 160 },
  { title: '盘点方式', dataIndex: '盘点方式', width: 110 },
  { title: '物料编码', dataIndex: '物料编码', width: 120 },
  { title: '机编条码', dataIndex: '机编条码', width: 130 },
  { title: '库存', dataIndex: '库存', width: 90, align: 'left', numeric: true },
  { title: '账面库存', dataIndex: '账面库存', width: 100, align: 'left', numeric: true },
  { title: '差异', dataIndex: '差异', width: 90, align: 'left', numeric: true },
  { title: '上月差异数量', dataIndex: '上月差异数量', width: 120, align: 'left', numeric: true },
  { title: '样机状态', dataIndex: '样机状态', width: 100, tag: true },
  { title: '门店差异确认', dataIndex: '门店差异确认', width: 120 },
  { title: '门店任务单号', dataIndex: '门店任务单号', width: 170 },
  { title: '分公司任务单号', dataIndex: '分公司任务单号', width: 170 },
  { title: '门店任务状态', dataIndex: '门店任务状态', width: 120, tag: true },
  { title: 'SAP单号', dataIndex: 'SAP单号', width: 150 },
  { title: '差异类型', dataIndex: '差异类型', width: 110 },
  { title: '差异订单号', dataIndex: '差异订单号', width: 150 },
  { title: '任务发起方', dataIndex: '任务发起方', width: 120 },
];
</script>

<template>
  <BoardShell
    title="盘点差异报表"
    :filter-defs="filterDefs"
    :kpis="[]"
    :columns="columns"
    :rows="rows as Row[]"
  />
</template>
