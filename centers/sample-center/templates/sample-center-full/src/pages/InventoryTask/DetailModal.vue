<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/** 门店盘点明细弹窗（点任务行「查看」打开） */
import { computed, reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconDownload } from '@arco-iconbox/vue-pangea-mobile';
import { DIFF_REASONS, DIFF_TIPS, buildDetail, type DetailRow } from '@/data/inventory';
import { downloadXls } from '@/utils/export';
import { statusColor } from '@/utils/statusTag';

const visible = ref(false);
const code = ref('');
const all = ref<DetailRow[]>([]);
const selected = ref<number[]>([]);
const f = reactive({ store: '', merchant: '', manager: '', status: [] as string[], reason: [] as string[] });
const pagination = reactive({ current: 1, pageSize: 10, showTotal: true, showJumper: true, showPageSize: true, pageSizeOptions: [10, 20, 50] });

function open(taskId: string) {
  code.value = taskId;
  all.value = buildDetail(taskId);
  selected.value = [];
  Object.assign(f, { store: '', merchant: '', manager: '', status: [], reason: [] });
  pagination.current = 1;
  visible.value = true;
}
defineExpose({ open });

const rows = computed(() => {
  const s = f.store.trim();
  const m = f.merchant.trim();
  const g = f.manager.trim();
  return all.value.filter((r) => {
    if (s && !r.store.includes(s)) return false;
    if (m && !r.merchant.includes(m)) return false;
    if (g && !r.manager.includes(g)) return false;
    if (f.status.length && !f.status.includes(r.status)) return false;
    if (f.reason.length && !f.reason.includes(r.reason)) return false;
    return true;
  });
});

const columns = withEllipsis([
  { title: '序号', slotName: 'no', width: 70, fixed: 'left' as const },
  { title: '营销中心', dataIndex: 'mc', width: 120 },
  { title: 'BU', dataIndex: 'bu', width: 90 },
  { title: '渠道店型', dataIndex: 'type', width: 110 },
  { title: '门店名称', dataIndex: 'store', width: 140, ellipsis: true, tooltip: true },
  { title: '门店CIS编码', dataIndex: 'cis', width: 130 },
  { title: '商家名称', dataIndex: 'merchant', width: 210, ellipsis: true, tooltip: true },
  { title: '网格经理', dataIndex: 'manager', width: 100 },
  { title: '品类大类', dataIndex: 'cat', width: 100 },
  { title: '物料组', dataIndex: 'group', width: 100 },
  { title: '样机型号', dataIndex: 'model', width: 130 },
  { title: '盘点状态', slotName: 'status', width: 100 },
  { title: '差异原因', slotName: 'reason', width: 190 },
  { title: '盘点时间', dataIndex: 'time', width: 160 },
]);

function exportRows() {
  const picked = rows.value.filter((r) => selected.value.includes(r.id));
  const list = picked.length ? picked : rows.value;
  if (!list.length) {
    Message.warning('当前没有可导出的记录，请调整筛选条件');
    return;
  }
  downloadXls(
    `门店盘点明细_${code.value}.xls`,
    columns.map((c) => c.title),
    list.map((r, i) => [i + 1, r.mc, r.bu, r.type, r.store, r.cis, r.merchant, r.manager, r.cat, r.group, r.model, r.status, r.reason, r.time]),
  );
  Message.success(picked.length ? `已导出勾选的 ${list.length} 条记录` : `已导出全部 ${list.length} 条记录`);
}
</script>

<template>
  <a-modal v-model:visible="visible" title="门店盘点明细" title-align="start" :width="1000" modal-class="pg-modal" align-center :footer="false" unmount-on-close>
    <div class="pg-dm__filters">
      <label class="pg-dm__f"><span>门店名称</span><a-input v-model="f.store" placeholder="请输入门店名称" allow-clear @input="pagination.current = 1" /></label>
      <label class="pg-dm__f"><span>商家名称</span><a-input v-model="f.merchant" placeholder="请输入商家名称" allow-clear @input="pagination.current = 1" /></label>
      <label class="pg-dm__f"><span>网格经理</span><a-input v-model="f.manager" placeholder="请输入网格经理" allow-clear @input="pagination.current = 1" /></label>
      <label class="pg-dm__f">
        <span>盘点状态</span>
        <a-select v-model="f.status" multiple allow-clear :max-tag-count="1" placeholder="请选择" @change="pagination.current = 1">
          <a-option value="已盘点">已盘点</a-option>
          <a-option value="未盘点">未盘点</a-option>
        </a-select>
      </label>
      <label class="pg-dm__f">
        <span>差异原因</span>
        <a-select v-model="f.reason" multiple allow-clear :max-tag-count="1" placeholder="请选择" @change="pagination.current = 1">
          <a-option v-for="r in DIFF_REASONS" :key="r" :value="r">{{ r }}</a-option>
        </a-select>
      </label>
    </div>
    <a-table
      row-key="id"
      :columns="columns"
      :data="rows"
      :pagination="pagination"
      :row-selection="{ type: 'checkbox', showCheckedAll: true }"
      v-model:selected-keys="selected"
      :scroll="{ x: 1900, y: 360 }"
      size="small"
      @page-change="(p: number) => (pagination.current = p)"
      @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
    >
      <template #empty>没有匹配的样机记录，请调整筛选条件</template>
      <template #no="{ rowIndex }">{{ (pagination.current - 1) * pagination.pageSize + rowIndex + 1 }}</template>
      <template #status="{ record }"><a-tag :color="statusColor(record.status)">{{ record.status }}</a-tag></template>
      <template #reason="{ record }">
        <a-tooltip v-if="record.reason" :content="DIFF_TIPS[record.reason]"><span class="pg-dm__reason">{{ record.reason }}</span></a-tooltip>
        <span v-else>—</span>
      </template>
    </a-table>
    <div class="pg-dm__foot">
      <a-button type="primary" @click="exportRows">
        <template #icon><IconDownload /></template>
        导出
      </a-button>
    </div>
  </a-modal>
</template>

<style scoped>
.pg-dm__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  margin-bottom: 12px;
}
.pg-dm__f {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 170px;
  font-size: 14px;
  color: var(--color-text-2);
}
.pg-dm__reason {
  color: rgb(var(--orange-6));
  cursor: default;
}
.pg-dm__foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
