<script setup lang="ts">
import { t } from '@/i18n';
/** MSC 附件上传的轻封装：选中即视为上传成功（原型不接真实上传），向外只暴露文件列表 */
import { Message } from '@arco-design/web-vue';
import MscAttachmentUpload, { type MscAttachmentFile } from '@/components/msc/MscAttachmentUpload.vue';

const files = defineModel<MscAttachmentFile[]>('files', { required: true });
withDefaults(
  defineProps<{ label: string; required?: boolean; maxSizeMb?: number; hint?: string; tooltip?: string }>(),
  { required: false, maxSizeMb: 100, hint: '', tooltip: '' },
);

const ACCEPT = ['png', 'jpg', 'jpeg', 'svg', 'psd', 'ai', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'zip', 'rar', 'mp4', 'mov'];
const fmtSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}m` : `${Math.max(1, Math.round(n / 1024))}k`);
let seed = 0;
const onUpload = (list: File[]) => {
  list.forEach((f) => files.value.push({ uid: `u${Date.now()}-${seed++}`, name: f.name, size: fmtSize(f.size), status: 'success' }));
};
const act = (what: string) => Message.info(t('{what}：原型演示', { what: t(what) }));
</script>

<template>
  <MscAttachmentUpload
    v-model:file-list="files"
    :label="label"
    :required="required"
    :accept="ACCEPT"
    :max-size-m-b="maxSizeMb"
    :hint="hint"
    :tooltip="tooltip"
    @upload="onUpload"
    @preview="act('预览')"
    @download="act('下载')"
    @batch-download="act('批量下载')"
  />
</template>
