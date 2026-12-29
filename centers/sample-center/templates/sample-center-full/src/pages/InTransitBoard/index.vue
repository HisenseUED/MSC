<script setup lang="ts">
/**
 * 样机在途明细看板
 * 数据/字段来源：样机盘点看板.html → BOARDS.intransit。无 KPI。UI 复用 BoardShell。
 */
import BoardShell, { type FilterDef, type ColumnDef, type Row } from '@/components/BoardShell.vue';
import rows from './data.json';

const filterDefs: FilterDef[] = [
  { field: '开始日期', label: '开始日期', type: 'date' },
  { field: '结束日期', label: '结束日期', type: 'date' },
  { field: '品类大类', label: '品类大类', cascadeTo: '物料组' } as FilterDef,
  { field: '物料组', label: '物料组', cascadeFrom: '品类大类' },
  { field: '营销中心', label: '营销中心', cascadeTo: '办事处' } as FilterDef,
  { field: '办事处', label: '办事处', cascadeFrom: '营销中心' },
  { field: '商家', label: '商家' },
  { field: '门店', label: '门店', cascadeFrom: '办事处' },
  { field: '任务类型', label: '任务类型' },
  { field: '型号', label: '型号' },
  { field: '是否铺借', label: '是否铺借样机', default: ['是'], options: ['是'] },
];

// 列对齐源 demo cols（在途明细字段较多）
const columns: ColumnDef[] = [
  { title: '铺借样机', dataIndex: '铺借样机', width: 96 },
  { title: '总部编码', dataIndex: '总部编码', width: 110 },
  { title: '总部名称', dataIndex: '总部名称', width: 120 },
  { title: '营销中心', dataIndex: '营销中心', width: 110 },
  { title: '分公司编码', dataIndex: '分公司编码', width: 110 },
  { title: '分公司名称', dataIndex: '分公司名称', width: 120 },
  { title: '办事处编码', dataIndex: '办事处编码', width: 110 },
  { title: '办事处名称', dataIndex: '办事处名称', width: 180 },
  { title: '所属任务商家MDM编码', dataIndex: '所属任务商家MDM编码', width: 170 },
  { title: '任务商家名称', dataIndex: '任务商家名称', width: 120 },
  { title: '门店编码', dataIndex: '门店编码', width: 110 },
  { title: '门店名称', dataIndex: '门店名称', width: 180 },
  { title: '品类大类', dataIndex: '品类大类', width: 96 },
  { title: '物料组编码', dataIndex: '物料组编码', width: 110 },
  { title: '物料组名称', dataIndex: '物料组名称', width: 120 },
  { title: '型号', dataIndex: '型号', width: 160 },
  { title: '分公司任务单号', dataIndex: '分公司任务单号', width: 160 },
  { title: '门店任务单号', dataIndex: '门店任务单号', width: 160 },
  { title: 'CIS业务单号', dataIndex: 'CIS业务单号', width: 150 },
  { title: 'SAP单号(委托单号)', dataIndex: 'SAP单号(委托单号)', width: 160 },
  { title: '任务类型', dataIndex: '任务类型', width: 130 },
  { title: '申请时间', dataIndex: '申请时间', width: 120 },
  { title: '门店任务状态', dataIndex: '门店任务状态', width: 130 },
  { title: '节点名称', dataIndex: '节点名称', width: 130 },
  { title: '工作项处理时间', dataIndex: '工作项处理时间', width: 140 },
  { title: '工作项处理人', dataIndex: '工作项处理人', width: 120 },
  { title: '审批意见', dataIndex: '审批意见', width: 140 },
];
</script>

<template>
  <BoardShell
    title="样机在途明细看板"
    :filter-defs="filterDefs"
    :kpis="[]"
    :columns="columns"
    :rows="rows as Row[]"
    :actions="[{ label: '查看流程', kind: 'approval', width: 72 }]"
  />
</template>
