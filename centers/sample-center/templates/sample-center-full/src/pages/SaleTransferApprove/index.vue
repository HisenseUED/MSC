<script setup lang="ts">
import { withEllipsis } from '@/utils/table';
/** 转销售审批（独立审批页）：审批页模板 + 中间内容（单号录入 / 基本信息 / 物料明细 / 图片凭证） */
import { ref, type Ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import MscAttachmentUpload, { type MscAttachmentFile } from '@/components/msc/MscAttachmentUpload.vue';
import ApprovalShell from '@/components/ApprovalShell.vue';
import ApprovalSection from '@/components/ApprovalSection.vue';
import { useApproval } from '@/data/approval';
import { money } from '@/utils/export';
import front from '@/assets/approval/proof-front.png';
import side from '@/assets/approval/proof-side.png';
import display from '@/assets/approval/proof-display.png';
import invoice from '@/assets/approval/invoice.png';

const ORDER = {
  purchaseNo: 'CG20261130001',
  orderNo: 'ZX20261130001',
  storeName: '台东利群店',
  merchantName: '青岛宇恒电器有限公司',
  initiator: '汪延队',
  initTime: '2026-11-30 09:45:20',
  saleType: '场内销售',
  taskName: '12月终端样机清理专项任务',
  collected: '是',
  remark: '样机成色良好，附件齐全，随单赠送延保券一张；价格已按样机折旧政策核算。',
};
const details = [{ store: '台东利群店', group: '电视', model: 'XQG100-UH1406YDIN 混曜紫', price: 3299, deduct: '8%', qty: 1, status: '完好' }];
const cols = withEllipsis([
  { title: '门店名称', dataIndex: 'store', width: 160 },
  { title: '物料组', dataIndex: 'group', width: 100 },
  { title: '产品型号', dataIndex: 'model', width: 240 },
  { title: '价格（元）', slotName: 'price', width: 120, align: 'right' as const },
  { title: '扣点', dataIndex: 'deduct', width: 90 },
  { title: '数量', dataIndex: 'qty', width: 80, align: 'right' as const },
  { title: '状态', dataIndex: 'status', width: 90 },
]);
const pager = { pageSize: 10, showTotal: true, showJumper: true, showPageSize: true };
// 图片凭证 / 发票：附件上传组件（预置已上传文件）
const proofFiles = ref<MscAttachmentFile[]>([
  { uid: 'p1', name: '物料实拍图-正面.png', size: '11k', status: 'success', url: front },
  { uid: 'p2', name: '物料实拍图-侧面.png', size: '11k', status: 'success', url: side },
  { uid: 'p3', name: '陈列张贴照片.png', size: '10k', status: 'success', url: display },
]);
const invoiceFiles = ref<MscAttachmentFile[]>([{ uid: 'i1', name: '发票.png', size: '76k', status: 'success', url: invoice }]);
const previewVisible = ref(false);
const previewSrc = ref('');
function onPreview(f: MscAttachmentFile) {
  previewSrc.value = f.url || '';
  previewVisible.value = true;
}
function download(f: MscAttachmentFile) {
  if (!f.url) return;
  const a = document.createElement('a');
  a.href = f.url;
  a.download = f.name;
  a.click();
}
function onBatchDownload(list: MscAttachmentFile[]) {
  list.forEach(download);
  Message.success(`已下载 ${list.length} 个附件`);
}
function onUpload(key: 'proof' | 'invoice', files: File[]) {
  const target: Ref<MscAttachmentFile[]> = key === 'proof' ? proofFiles : invoiceFiles;
  files.forEach((f, i) => {
    target.value = [
      ...target.value,
      { uid: `${Date.now()}${i}`, name: f.name, size: (f.size / 1024).toFixed(0) + 'k', status: 'success', url: URL.createObjectURL(f) },
    ];
  });
}
const chainNo = ref(ORDER.orderNo);

const approval = useApproval({
  steps: ['营销员发起', '分公司市场总审批', '结束'],
  start: { node: '营销员发起申请', operator: '汪延队', time: '2026-11-30 09:45:20', comment: '样机在途上样机转销售流程，申请转销售' },
  reviewer: '分公司市场总',
});
</script>

<template>
  <ApprovalShell title="转销售审批" :approval="approval" :applicant="ORDER.initiator" org="青岛分公司" :submit-time="ORDER.initTime" :no="ORDER.orderNo">
    <ApprovalSection title="单号录入">
      <a-form layout="vertical" :model="{ chainNo }">
        <a-row :gutter="20">
          <a-col :xs="24" :md="12" :xl="8">
            <a-form-item label="连锁平台样转销单号" extra="为商家样机采购订单，嘉岳、五星必填，其余非必填">
              <a-input v-model="chainNo" placeholder="请输入连锁平台样转销单号" allow-clear />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </ApprovalSection>
    <ApprovalSection title="基本信息">
      <a-row :gutter="20">
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">门店名称</div><div class="pg-aps__val">{{ ORDER.storeName }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">商家名称</div><div class="pg-aps__val">{{ ORDER.merchantName }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">发起人</div><div class="pg-aps__val">{{ ORDER.initiator }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">销售日期</div><div class="pg-aps__val">{{ ORDER.initTime }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">销售类型</div><div class="pg-aps__val">{{ ORDER.saleType }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">任务名称</div><div class="pg-aps__val">{{ ORDER.taskName }}</div></a-col>
        <a-col :xs="24" :sm="12" :xl="6"><div class="pg-aps__lab">是否集采</div><div class="pg-aps__val">{{ ORDER.collected }}</div></a-col>
        <a-col :span="24"><div class="pg-aps__lab">备注</div><div class="pg-aps__val">{{ ORDER.remark }}</div></a-col>
      </a-row>
    </ApprovalSection>
    <ApprovalSection title="物料明细（型号 / 价格）">
      <a-table row-key="model" :columns="cols" :data="details" :pagination="pager" :scroll="{ x: 880 }">
        <template #price="{ record }">{{ money(record.price) }}</template>
      </a-table>
    </ApprovalSection>
    <ApprovalSection title="图片凭证">
      <MscAttachmentUpload
        v-model:file-list="proofFiles"
        label="图片凭证"
        :accept="['png', 'jpg', 'jpeg']"
        @upload="(f: File[]) => onUpload('proof', f)"
        @preview="onPreview"
        @download="download"
        @batch-download="onBatchDownload"
      />
      <MscAttachmentUpload
        v-model:file-list="invoiceFiles"
        class="pg-st__invoice"
        label="发票"
        :accept="['png', 'jpg', 'jpeg', 'pdf']"
        @upload="(f: File[]) => onUpload('invoice', f)"
        @preview="onPreview"
        @download="download"
        @batch-download="onBatchDownload"
      />
      <a-image-preview v-model:visible="previewVisible" :src="previewSrc" />
    </ApprovalSection>
  </ApprovalShell>
</template>

<style scoped>
.pg-st__invoice { margin-top: 20px; }
</style>
