<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/** 门店认购明细弹窗（门店查看） */
import { computed, reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconDownload } from '@arco-iconbox/vue-pangea-mobile';
import type { Task } from '@/data/types';
import { slash } from '@/data/mock';
import { downloadXls } from '@/utils/export';
import { statusColor } from '@/utils/statusTag';

const emit = defineEmits<{ (e: 'view-product', t: Task): void }>();

const visible = ref(false);
const task = ref<Task | null>(null);
const f = reactive({ store: '', sub: '', plant: '' });
const pagination = reactive({
  current: 1,
  pageSize: 10,
  showTotal: true,
  showJumper: true,
  showPageSize: true,
  pageSizeOptions: [10, 20, 30, 50],
});

function open(t: Task) {
  task.value = t;
  Object.assign(f, { store: '', sub: '', plant: '' });
  pagination.current = 1;
  visible.value = true;
}
defineExpose({ open });

const rows = computed(() => {
  const t = task.value;
  if (!t) return [];
  const kw = f.store.trim();
  return t.stores.filter((x) => {
    if (kw && !x.store.includes(kw)) return false;
    if (f.sub && x.subStatus !== f.sub) return false;
    if (f.plant && x.plantStatus !== f.plant) return false;
    return true;
  });
});

const valid = computed(() => (task.value ? `${slash(task.value.start)} 至 ${slash(task.value.end)}` : ''));

const columns = withEllipsis([
  { title: '序号', slotName: 'index', width: 70, fixed: 'left' as const },
  { title: '品类大类', dataIndex: 'cat', width: 100 },
  { title: '物料组', dataIndex: 'matGrp', width: 110 },
  { title: '机型', dataIndex: 'mtype', width: 130 },
  { title: '营销中心', dataIndex: 'mkt', width: 120 },
  { title: '办事处', dataIndex: 'ofc', width: 130 },
  { title: 'BD', dataIndex: 'bd', width: 90 },
  { title: 'BU', dataIndex: 'bu', width: 100 },
  { title: '商家名称', dataIndex: 'mName', width: 200, ellipsis: true, tooltip: true },
  { title: '门店编码', dataIndex: 'cis', width: 120 },
  { title: '门店名称', dataIndex: 'store', width: 180, ellipsis: true, tooltip: true },
  { title: '门店级别', dataIndex: 'level', width: 90 },
  { title: '产品型号', dataIndex: 'model', width: 140 },
  { title: '机器编号', dataIndex: 'sn', width: 150 },
  { title: '办事处经理', dataIndex: 'plm', width: 110 },
  { title: '网格经理', dataIndex: 'gm', width: 100 },
  { title: '认购数量', slotName: 'qty', width: 90 },
  { title: '有效期时间', slotName: 'valid', width: 190 },
  { title: '认购状态', slotName: 'subStatus', width: 100 },
  { title: '实际认购时间', slotName: 'subTime', width: 150 },
  { title: '上样截止日期', dataIndex: 'deadline', width: 120 },
  { title: '上样状态', slotName: 'plantStatus', width: 100 },
  { title: '实际上样时间', slotName: 'plantTime', width: 130 },
  { title: '操作', slotName: 'actions', width: 100, fixed: 'right' as const },
]);

function exportRows() {
  const t = task.value;
  if (!t) return;
  if (!rows.value.length) {
    Message.warning('暂无可导出的数据');
    return;
  }
  const cols = columns.map((c) => c.title);
  downloadXls(
    '门店认购明细.xls',
    cols,
    rows.value.map((x, i) => [i + 1, x.cat, x.matGrp, x.mtype, x.mkt, x.ofc, x.bd, x.bu, x.mName, x.cis, x.store, x.level, x.model, x.sn, x.plm, x.gm, (x.subQty || 0) + ' 台', valid.value, x.subStatus, x.subTime || '—', x.deadline, x.plantStatus, x.plantTime || '—', '查看']),
  );
  Message.success(`已导出 ${rows.value.length} 条记录`);
}
</script>

<template>
  <a-modal
    v-model:visible="visible"
    title="门店认购明细"
    title-align="start"
    :width="1000"
    modal-class="pg-modal" align-center
    :footer="false"
    unmount-on-close
  >
    <div class="pg-detail__filters">
      <label class="pg-detail__f">
        <span>门店名称</span>
        <a-input v-model="f.store" placeholder="请输入门店名称" allow-clear @input="pagination.current = 1" />
      </label>
      <label class="pg-detail__f">
        <span>认购状态</span>
        <a-select v-model="f.sub" placeholder="请选择" allow-clear @change="pagination.current = 1">
          <a-option value="已认购">已认购</a-option>
          <a-option value="未认购">未认购</a-option>
        </a-select>
      </label>
      <label class="pg-detail__f">
        <span>上样状态</span>
        <a-select v-model="f.plant" placeholder="请选择" allow-clear @change="pagination.current = 1">
          <a-option value="已上样">已上样</a-option>
          <a-option value="未上样">未上样</a-option>
        </a-select>
      </label>
    </div>
    <a-table
      row-key="sn"
      :columns="columns"
      :data="rows"
      :pagination="pagination"
      :scroll="{ x: 3000, y: 360 }"
            size="small"
      @page-change="(p: number) => (pagination.current = p)"
      @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
    >
      <template #empty>暂无符合条件的数据</template>
      <template #index="{ rowIndex }">{{ (pagination.current - 1) * pagination.pageSize + rowIndex + 1 }}</template>
      <template #qty="{ record }">{{ record.subQty || 0 }} 台</template>
      <template #valid>{{ valid }}</template>
      <template #subStatus="{ record }">
        <a-tag :color="statusColor(record.subStatus)">{{ record.subStatus }}</a-tag>
      </template>
      <template #subTime="{ record }">{{ record.subTime || '—' }}</template>
      <template #plantStatus="{ record }">
        <a-tag :color="statusColor(record.plantStatus)">{{ record.plantStatus }}</a-tag>
      </template>
      <template #plantTime="{ record }">{{ record.plantTime || '—' }}</template>
      <template #actions>
        <a-link @click="task && emit('view-product', task)">新品查看</a-link>
      </template>
    </a-table>
    <div class="pg-detail__foot">
      <a-button type="primary" @click="exportRows">
        <template #icon><IconDownload /></template>
        导出
      </a-button>
    </div>
  </a-modal>
</template>

<style scoped>
.pg-detail__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  margin-bottom: 12px;
}
.pg-detail__f {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: var(--color-text-2);
  white-space: nowrap;
}
.pg-detail__f :deep(.arco-input-wrapper),
.pg-detail__f :deep(.arco-select-view-single) {
  width: 200px;
}
.pg-detail__foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
