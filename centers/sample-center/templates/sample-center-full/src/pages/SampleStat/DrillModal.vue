<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/** 下钻明细弹窗：某营销中心 / 办事处 / 网格经理下的门店认购与上样明细 */
import { computed, reactive, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconDownload } from '@arco-iconbox/vue-pangea-mobile';
import type { RawSsRow } from '@/data/types';
import { downloadXls } from '@/utils/export';
import { statusColor } from '@/utils/statusTag';

const visible = ref(false);
const title = ref('门店明细');
const source = ref<RawSsRow[]>([]);
const f = reactive({ model: '', store: '', sub: '', plant: '' });
const selected = ref<string[]>([]);
const pagination = reactive({ current: 1, pageSize: 10, showTotal: true, showPageSize: true, pageSizeOptions: [10, 20, 50] });

function open(t: string, rows: RawSsRow[]) {
  title.value = t;
  source.value = rows;
  Object.assign(f, { model: '', store: '', sub: '', plant: '' });
  selected.value = [];
  pagination.current = 1;
  visible.value = true;
}
defineExpose({ open });

const uniq = (arr: string[]) => Array.from(new Set(arr));
const modelOpts = computed(() => uniq(source.value.map((r) => r.model)));
const storeOpts = computed(() => uniq(source.value.map((r) => r.store)));
const rows = computed(() =>
  source.value.filter(
    (r) =>
      (!f.model || r.model === f.model) &&
      (!f.store || r.store === f.store) &&
      (!f.sub || r.subStatus === f.sub) &&
      (!f.plant || r.plantStatus === f.plant),
  ),
);
const columns = withEllipsis([
  { title: '序号', slotName: 'no', width: 70 },
  { title: '门店编码', dataIndex: 'cis', width: 120 },
  { title: '门店名称', dataIndex: 'store', width: 180, ellipsis: true, tooltip: true },
  { title: '型号', dataIndex: 'model', width: 130 },
  { title: '任务单号', dataIndex: 'taskId', width: 150 },
  { title: '机器编号', dataIndex: 'sn', width: 140 },
  { title: '网格经理', dataIndex: 'mgr', width: 100 },
  { title: '认购状态', slotName: 'sub', width: 100 },
  { title: '认购时间', dataIndex: 'subTime', width: 170 },
  { title: '上样状态', slotName: 'plant', width: 100 },
  { title: '上样时间', dataIndex: 'plantTime', width: 170 },
]);

const rowKey = (r: RawSsRow) => r.sn;
function exportRows() {
  const list = selected.value.length ? rows.value.filter((r) => selected.value.includes(r.sn)) : rows.value;
  downloadXls(
    '门店认购与上样明细.xls',
    columns.map((c) => c.title),
    list.map((r, i) => [i + 1, r.cis, r.store, r.model, r.taskId, r.sn, r.mgr, r.subStatus, r.subTime, r.plantStatus, r.plantTime]),
  );
  Message.success(selected.value.length ? `已导出已选 ${list.length} 条明细` : `已导出当前筛选结果 ${list.length} 条`);
}
</script>

<template>
  <a-modal v-model:visible="visible" :title="title" title-align="start" :width="1000" modal-class="pg-modal" align-center :footer="false" unmount-on-close>
    <div class="pg-drill__filters">
      <label class="pg-drill__f"><span>型号</span>
        <a-select v-model="f.model" placeholder="全部" allow-clear @change="pagination.current = 1">
          <a-option v-for="m in modelOpts" :key="m" :value="m">{{ m }}</a-option>
        </a-select>
      </label>
      <label class="pg-drill__f"><span>门店</span>
        <a-select v-model="f.store" placeholder="全部" allow-clear allow-search @change="pagination.current = 1">
          <a-option v-for="s in storeOpts" :key="s" :value="s">{{ s }}</a-option>
        </a-select>
      </label>
      <label class="pg-drill__f"><span>认购状态</span>
        <a-select v-model="f.sub" placeholder="全部" allow-clear @change="pagination.current = 1">
          <a-option value="已认购">已认购</a-option>
          <a-option value="未认购">未认购</a-option>
        </a-select>
      </label>
      <label class="pg-drill__f"><span>上样状态</span>
        <a-select v-model="f.plant" placeholder="全部" allow-clear @change="pagination.current = 1">
          <a-option value="已上样">已上样</a-option>
          <a-option value="未上样">未上样</a-option>
        </a-select>
      </label>
    </div>
    <a-table
      :row-key="rowKey as any"
      :columns="columns"
      :data="rows"
      :pagination="pagination"
      :row-selection="{ type: 'checkbox', showCheckedAll: true }"
      v-model:selected-keys="selected"
      :scroll="{ x: 1400, y: 360 }"
            size="small"
      @page-change="(p: number) => (pagination.current = p)"
      @page-size-change="(s: number) => ((pagination.pageSize = s), (pagination.current = 1))"
    >
      <template #empty>暂无明细</template>
      <template #no="{ rowIndex }">{{ (pagination.current - 1) * pagination.pageSize + rowIndex + 1 }}</template>
      <template #sub="{ record }"><a-tag :color="statusColor(record.subStatus)">{{ record.subStatus }}</a-tag></template>
      <template #plant="{ record }"><a-tag :color="statusColor(record.plantStatus)">{{ record.plantStatus }}</a-tag></template>
    </a-table>
    <div class="pg-drill__foot">
      <span class="pg-drill__pick">已选 {{ selected.length }} 条</span>
      <a-button type="primary" @click="exportRows">
        <template #icon><IconDownload /></template>
        导出
      </a-button>
    </div>
  </a-modal>
</template>

<style scoped>
.pg-drill__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  margin-bottom: 12px;
}
.pg-drill__f {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: var(--color-text-2);
  white-space: nowrap;
}
.pg-drill__f :deep(.arco-select-view-single) {
  width: 180px;
}
.pg-drill__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
}
.pg-drill__pick {
  font-size: 13px;
  color: var(--color-text-3);
}
</style>
