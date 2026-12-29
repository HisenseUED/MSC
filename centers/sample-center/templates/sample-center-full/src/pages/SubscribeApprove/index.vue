<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/** 认购任务审批（独立审批页）：审批页模板 + 中间内容（基本信息 / 认购门店 / 认购产品） */
import { reactive, ref } from 'vue';
import ApprovalShell from '@/components/ApprovalShell.vue';
import ApprovalSection from '@/components/ApprovalSection.vue';
import { useApproval } from '@/data/approval';
import { money } from '@/utils/export';
import previewImg from '@/assets/approval/product-preview.png';

const TASK = {
  taskNo: 'RG20261201001',
  branch: '青岛分公司',
  taskName: '12月门店产品认购任务',
  initiator: '汪延队',
  initTime: '2026-12-01 10:20:35',
};
const stores = [
  { bd: 'BD值', bu: 'BU值', level: 'A级', store: '台东利群店', cis: 'CIS-QD-00128' },
  { bd: 'BD值', bu: 'BU值', level: 'B级', store: '崂山丽达店', cis: 'CIS-QD-00342' },
  { bd: 'BD值', bu: 'BU值', level: 'A级', store: '济南泉城店', cis: 'CIS-JN-00517' },
  { bd: 'BD值', bu: 'BU值', level: 'B级', store: '烟台振华店', cis: 'CIS-YT-00209' },
  { bd: 'BD值', bu: 'BU值', level: 'C级', store: '青岛城阳店', cis: 'CIS-QD-00219' },
];
const products = [
  { theme: '12月开门红', model: '75E5N PRO', series: 'E5N系列', refPrice: 6299, price: 5299, valid: '2026-12-01 ~ 2026-12-10', freq: '每周' },
];
const storeCols = withEllipsis([
  { title: 'BD', dataIndex: 'bd', width: 120 },
  { title: 'BU', dataIndex: 'bu', width: 120 },
  { title: '门店级别', slotName: 'level', width: 110 },
  { title: '门店名称', dataIndex: 'store', width: 220 },
  { title: '门店CIS编码', dataIndex: 'cis', width: 180 },
]);
const productCols = withEllipsis([
  { title: '主题', dataIndex: 'theme', width: 130 },
  { title: '产品型号', dataIndex: 'model', width: 140 },
  { title: '产品系列', dataIndex: 'series', width: 110 },
  { title: '零售建议价格', slotName: 'ref', width: 130 },
  { title: '产品认购价', slotName: 'price', width: 120 },
  { title: '有效期时间', dataIndex: 'valid', width: 210 },
  { title: '发布频率', dataIndex: 'freq', width: 100 },
  { title: '认购预览图', slotName: 'img', width: 130 },
]);
const storePager = reactive({ pageSize: 10, showTotal: true, showJumper: true, showPageSize: true });
const previewVisible = ref(false);
const levelColor: Record<string, string> = { A级: 'green', B级: 'arcoblue', C级: 'orange' };

const approval = useApproval({
  steps: ['营销员发起', '分公司市场总审批', '结束'],
  start: { node: '营销员发起认购申请', operator: '汪延队', time: '2026-12-01 10:20:35', comment: '12月认购任务已发起，认购门店及产品明细已确认，请审核' },
  reviewer: '分公司市场总',
});
</script>

<template>
  <ApprovalShell title="认购任务审批" :approval="approval" :applicant="TASK.initiator" :org="TASK.branch" :submit-time="TASK.initTime" :no="TASK.taskNo">
    <ApprovalSection title="基本信息">
      <a-row :gutter="20">
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">任务单号</div><div class="pg-aps__val">{{ TASK.taskNo }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">分公司</div><div class="pg-aps__val">{{ TASK.branch }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">任务名称</div><div class="pg-aps__val">{{ TASK.taskName }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">发起人</div><div class="pg-aps__val">{{ TASK.initiator }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">发起时间</div><div class="pg-aps__val">{{ TASK.initTime }}</div></a-col>
      </a-row>
    </ApprovalSection>
    <ApprovalSection title="认购门店">
      <a-table row-key="cis" :columns="storeCols" :data="stores" :pagination="storePager" :scroll="{ x: 750 }">
        <template #level="{ record }"><a-tag :color="levelColor[record.level]">{{ record.level }}</a-tag></template>
      </a-table>
    </ApprovalSection>
    <ApprovalSection title="认购产品">
      <a-table row-key="model" :columns="productCols" :data="products" :pagination="false" :scroll="{ x: 1000 }">
        <template #ref="{ record }"><span class="pg-sa__ref">{{ money(record.refPrice) }}</span></template>
        <template #price="{ record }"><b class="pg-sa__price">{{ money(record.price) }}</b></template>
        <template #img><a-link @click="previewVisible = true">查看图片</a-link></template>
      </a-table>
    </ApprovalSection>
    <a-image-preview v-model:visible="previewVisible" :src="previewImg" />
  </ApprovalShell>
</template>

<style scoped>
.pg-sa__ref { color: var(--color-text-3); text-decoration: line-through; }
.pg-sa__price { color: rgb(var(--primary-6)); font-weight: 600; }
</style>
