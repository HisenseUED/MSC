<script setup lang="ts">
/**
 * SAP及样机系统库存差异表（SAP及样机系统库存差异看板 子表）
 * 数据/字段来源：样机盘点看板.html → BOARDS.storeTable（字段很多）。无 KPI。UI 复用 BoardShell。
 */
import BoardShell, { type FilterDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import rows from './data.json';

const filterDefs: FilterDef[] = [
  { field: '分公司名称', label: '分公司', cascadeTo: '办事处' } as FilterDef,
  { field: '办事处', label: '办事处', cascadeFrom: '分公司名称' },
  { field: '门店名称', label: '门店', cascadeFrom: '办事处' },
  { field: '物料组', label: '物料组', cascadeTo: '型号' } as FilterDef,
  { field: '型号', label: '型号', cascadeFrom: '物料组' },
];

const columns: ColumnDef[] = [
  { title: '分公司名称', dataIndex: '分公司名称', width: 120 },
  { title: '分公司编码', dataIndex: '分公司编码', width: 110 },
  { title: '办事处', dataIndex: '办事处', width: 180 },
  { title: '所属商家编码', dataIndex: '所属商家编码', width: 120 },
  { title: '所属商家名称', dataIndex: '所属商家名称', width: 120 },
  { title: '门店编码', dataIndex: '门店编码', width: 110 },
  { title: '门店名称', dataIndex: '门店名称', width: 180 },
  { title: '导购员', dataIndex: '导购员', width: 110 },
  { title: '业务经理', dataIndex: '业务经理', width: 110 },
  { title: '型号', dataIndex: '型号', width: 160 },
  { title: '物料组', dataIndex: '物料组', width: 110 },
  { title: '物料号', dataIndex: '物料号', width: 120 },
  { title: '上样时间', dataIndex: '上样时间', width: 120 },
  { title: 'sap库存数', dataIndex: 'sap库存数', width: 100, align: 'left', numeric: true },
  { title: '样机系统库存数', dataIndex: '样机系统库存数', width: 130, align: 'left', numeric: true },
  { title: '系统差异数', dataIndex: '系统差异数', width: 110, align: 'left', numeric: true },
  { title: '任务类型', dataIndex: '任务类型', width: 130 },
  { title: '任务状态', dataIndex: '任务状态', width: 110, tag: true },
  { title: '尺寸（匹数、容积段）', dataIndex: '尺寸（匹数、容积段）', width: 160 },
  { title: 'SAP型号', dataIndex: 'SAP型号', width: 150 },
  { title: '是否标准内出样', dataIndex: '是否标准内出样', width: 130 },
  { title: '空调实机', dataIndex: '空调实机', width: 100 },
  { title: '渠道模型1', dataIndex: '渠道模型1', width: 110 },
  { title: '渠道模型2', dataIndex: '渠道模型2', width: 110 },
  { title: '集团一级标签', dataIndex: '集团一级标签', width: 120 },
  { title: '集团二级标签', dataIndex: '集团二级标签', width: 120 },
  { title: '是否铺借样机', dataIndex: '是否铺借样机', width: 120 },
  { title: '是否500强', dataIndex: '是否500强', width: 100 },
  { title: 'SAP账龄(天)', dataIndex: 'SAP账龄(天)', width: 110, align: 'left', numeric: true },
  { title: '公司一级分类', dataIndex: '公司一级分类', width: 120 },
  { title: '公司二级分类', dataIndex: '公司二级分类', width: 120 },
  { title: '公司三级分类', dataIndex: '公司三级分类', width: 120 },
  { title: '门店BD', dataIndex: '门店BD', width: 110 },
  { title: '门店BU', dataIndex: '门店BU', width: 110 },
  { title: '门店状态', dataIndex: '门店状态', width: 100 },
  { title: '所属商家状态', dataIndex: '所属商家状态', width: 120 },
];
</script>

<template>
  <BoardShell
    title="SAP及样机系统库存差异表"
    :filter-defs="filterDefs"
    :kpis="[]"
    :columns="columns"
    :rows="rows as Row[]"
  />
</template>
