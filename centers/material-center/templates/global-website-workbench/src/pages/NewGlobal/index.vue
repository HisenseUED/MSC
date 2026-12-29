<script setup lang="ts">
import { t } from '@/i18n';
/**
 * 新建需求 -【全球派发】（还原《海外官网.html》renderT1New / submitT1）
 * 总部发起：需求基本信息 + 素材信息 + 派发名单；提交后按区域负责人拆分为子需求单。
 */
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Message, Modal } from '@arco-design/web-vue';
import FormPageHead from '@/components/FormPageHead.vue';
import FormPageShell from '@/components/FormPageShell.vue';
import SenderTable from '@/components/SenderTable.vue';
import { ALL_SENDER_KEYS, SENDER_GROUPS, toRecipient } from '@/data/contacts';
import HintIcon from '@/components/HintIcon.vue';
import PageSection from '@/components/PageSection.vue';
import MscAttachmentUpload, { type MscAttachmentFile } from '@/components/msc/MscAttachmentUpload.vue';
import { session, drafts, sendResult } from '@/store/session';
import { nowStr } from '@/store/demand';
import {
  ALL_T1,
  ROLE_META,
  T1_SECTIONS,
  T1_TYPES,
  makeParentNo,
  makeT1No,
  seq,
  type T1Row,
} from '@/data/mock';

const router = useRouter();
const TODAY = '2026-11-10';

const allKeys = ALL_SENDER_KEYS;
const draft = drafts.t1;

const roleTitle = ROLE_META[session.role].title;
const initiator = draft ? draft.initiator : `6800-空调总部 / ${roleTitle}`;
const initDate = draft ? draft.date : TODAY;
const hint = computed(() =>
  draft
    ? t('已恢复 {time} 暂存的草稿，发起人与发起日期沿用原暂存值', { time: draft.savedAt })
    : t('提交后按区域负责人自动拆分为子需求单，并群发至各区域负责人邮箱'),
);
const idPreview = computed(() => makeT1No([t('国家简写')], seq.t1 + 1));

/* ───── 表单状态 ───── */
const form = reactive({
  name: draft?.name ?? '',
  types: draft ? [...draft.types] : ([] as string[]),
  sections: draft ? [...draft.sections] : ([] as string[]),
  range: draft ? [...draft.range] : ['2026-11-20', '2026-11-30'],
  deadline: draft?.deadline ?? '2026-11-18',
  desc: draft?.desc ?? '',
  senders: draft ? [...draft.senders] : [...allKeys],
});
const files = ref<MscAttachmentFile[]>(
  (draft?.fileNames ?? []).map((name, i) => ({ uid: `d${i}`, name, size: '—', status: 'success' as const })),
);
const formRef = ref();

/* ───── 附件（只做前端 mock，不真正上传） ───── */
const ACCEPT = ['png', 'jpg', 'svg', 'psd', 'ai', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'zip', 'rar'];
const fmtSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}m` : `${Math.max(1, Math.round(n / 1024))}k`);
let uidSeed = 0;
const onUpload = (list: File[]) => {
  list.forEach((f) => files.value.push({ uid: `u${Date.now()}-${uidSeed++}`, name: f.name, size: fmtSize(f.size), status: 'success' }));
  formRef.value?.clearValidate('files');
};
const onFileAction = (what: string) => Message.info(t('{what}：原型演示', { what: t(what) }));

/* ───── 校验 ───── */
type Cb = (error?: string) => void;
const rules = computed(() => ({
  name: [
    { required: true, message: t('请输入需求名称') },
    { maxLength: 30, message: t('需求名称需 ≤30 字') },
  ],
  types: [{ required: true, type: 'array' as const, minLength: 1, message: t('请至少选择 1 项需求类型') }],
  sections: [{ required: true, type: 'array' as const, minLength: 1, message: t('请至少选择 1 项页面板块') }],
  range: [
    {
      validator: (v: string[] | undefined, cb: Cb) => {
        if (!v || v.length < 2 || !v[0] || !v[1] || v[1] < v[0]) cb(t('请选择计划上线时间段，结束日期不得早于开始日期'));
        else cb();
      },
    },
  ],
  deadline: [{ required: true, message: t('请选择区域负责人审批截至日期') }],
  desc: [{ required: true, message: t('请填写需求描述（变更前 / 变更后）') }],
  files: [
    {
      validator: (_v: unknown, cb: Cb) => (files.value.length ? cb() : cb(t('请上传附件'))),
    },
  ],
  senders: [
    {
      validator: (v: string[] | undefined, cb: Cb) => (v && v.length ? cb() : cb(t('请至少选择 1 位区域负责人'))),
    },
  ],
}));

const formModel = computed(() => ({ ...form, files: files.value.length }));

/* ───── 暂存 / 离开 ───── */
const saveDraft = () => {
  drafts.t1 = {
    initiator,
    date: initDate,
    savedAt: nowStr(),
    name: form.name.trim(),
    types: [...form.types],
    sections: [...form.sections],
    range: [...form.range],
    deadline: form.deadline,
    desc: form.desc,
    fileNames: files.value.map((f) => f.name),
    senders: [...form.senders],
  };
  Message.success(t('已暂存草稿，下次打开将自动带出原发起人与发起日期'));
};
const confirmLeave = () => {
  Modal.confirm({
    title: t('提示'),
    content: t('返回之后当前页面信息将无法保存，是否确认？'),
    okText: t('确认'),
    cancelText: t('取消'),
    onOk: () => {
      drafts.t1 = null;
      router.push('/workbench');
    },
  });
};

/* ───── 提交：按区域负责人拆分子单 ───── */
const submitting = ref(false);
const submit = async () => {
  const errors = await formRef.value?.validate();
  if (errors) {
    Message.error(t('请完善表单必填项'));
    return;
  }
  submitting.value = true;
  const groups = SENDER_GROUPS.filter((g) => form.senders.includes(g.key));
  const firstSeq = seq.t1 + 1;
  const parentId = makeParentNo(firstSeq);
  const [launchStart, launchEnd] = form.range;
  groups.forEach((g, i) => {
    seq.t1 = firstSeq + i;
    const recipient = toRecipient(g);
    const codes = g.countries.map((c) => c.country.code);
    const row: T1Row = {
      id: makeT1No(codes, seq.t1),
      parentId,
      name: form.name.trim(),
      types: [...form.types],
      sections: [...form.sections],
      codes,
      c: codes[0],
      recipient,
      launchStart,
      launchEnd,
      deadline: form.deadline,
      extendDeadline: null,
      status: 'pending',
      priority: '中',
      desc: form.desc.trim(),
      attachments: files.value.map((x) => ({ name: x.name, size: '' })),
      feedbacks: [],
      online: null,
      initiator: `6800-空调总部 / ${roleTitle}`,
      opsName: '刘扬',
      createdAt: nowStr(),
      updatedAt: nowStr(),
      logs: [
        { t: nowStr(), a: '总部发起人创建并按区域负责人群发需求' },
        { t: nowStr(), a: `需求已发送至 ${recipient.m} 邮箱（${recipient.countries.map((c) => c.n).join('、')}）` },
      ],
    };
    ALL_T1.unshift(row);
  });
  const p3 = (n: number) => String(n).padStart(3, '0');
  sendResult.value = {
    parentId,
    seqText: `${p3(firstSeq)} – ${p3(seq.t1)}`,
    groups: groups.length,
    countries: new Set(groups.flatMap((g) => g.countries.map((c) => c.country.code))).size,
  };
  drafts.t1 = null;
  submitting.value = false;
  router.push('/workbench');
};
</script>

<template>
  <FormPageShell>
    <template #head>
    <FormPageHead :title="t('新建需求 -【全球派发】')" :role-text="t(roleTitle)" :hint="hint" @back="confirmLeave">
      <a-button @click="confirmLeave">{{ t('取消') }}</a-button>
      <a-button @click="saveDraft">{{ t('暂存') }}</a-button>
      <a-button type="primary" :loading="submitting" @click="submit">{{ t('提交并分发') }}</a-button>
    </FormPageHead>
    </template>

    <a-form ref="formRef" :model="formModel" :rules="rules" layout="vertical" class="nf__form">
      <PageSection :title="t('需求基本信息')">
        <a-row :gutter="24">
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('需求编号')" :tooltip="t('系统生成：子单为 GD-国家简写-序号（多国子单写作 GD-US|CA|MX-001）；主单为 GD-GLOBAL-序号，且与首张子单同号')">
              <span class="readonly">{{ t('{id}（提交后生成）', { id: idPreview }) }}</span>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('发起人')"><span class="readonly">{{ t(initiator) }}</span></a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('发起日期')"><span class="readonly">{{ initDate }}</span></a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="name" :label="t('需求名称')" required :tooltip="t('用于列表与看板展示')">
              <a-input v-model="form.name" :max-length="30" show-word-limit :placeholder="t('请输入需求名称（≤30字）')" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="types" :label="t('需求类型')" required :tooltip="t('与页面板块并存，两者互不覆盖')">
              <a-select v-model="form.types" multiple allow-clear :placeholder="t('请选择（可多选）')">
                <a-option v-for="o in T1_TYPES" :key="o" :value="o">{{ t(o) }}</a-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="sections" :label="t('页面板块')" required :tooltip="t('用于匹配区域收件组')">
              <a-select v-model="form.sections" multiple allow-clear :placeholder="t('请选择（可多选）')">
                <a-option v-for="o in T1_SECTIONS" :key="o" :value="o">{{ t(o) }}</a-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="range" :label="t('计划上线时间段')" required>
              <a-range-picker v-model="form.range" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="deadline" :label="t('区域负责人审批截至日期')" required :tooltip="t('距提交日不足 5 个工作日时给出提示，允许提交')">
              <a-date-picker v-model="form.deadline" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item field="desc" :label="t('需求描述')" required>
              <a-textarea v-model="form.desc" :auto-size="{ minRows: 3, maxRows: 6 }" :placeholder="t('请写明变更前与变更后的差异')" />
            </a-form-item>
          </a-col>
        </a-row>
      </PageSection>

      <PageSection :title="t('素材信息')">
        <template #tag><HintIcon :text="t('Master 素材由总部板块内容负责人提供')" /></template>
        <a-form-item field="files" hide-label>
          <MscAttachmentUpload
            v-model:file-list="files"
            :label="t('附件上传')"
            required
            :accept="ACCEPT"
            :max-size-m-b="100"
            @upload="onUpload"
            @preview="onFileAction('预览')"
            @download="onFileAction('下载')"
            @batch-download="onFileAction('批量下载')"
          />
        </a-form-item>
      </PageSection>

      <PageSection :title="t('派发名单')">
        <template #tag><HintIcon :text="t('大区固定第一列，勾选以区域负责人为单位，按负责人统计已选人数与覆盖国家数')" /></template>
        <a-form-item field="senders" hide-label>
          <div class="nf__sender">
            <SenderTable v-model:selected="form.senders" />
          </div>
        </a-form-item>
      </PageSection>
    </a-form>
  </FormPageShell>
</template>

<style scoped>
.nf__form :deep(.arco-form-item-wrapper-col),
.nf__form :deep(.arco-form-item-content-wrapper),
.nf__form :deep(.arco-form-item-content) {
  min-width: 0;
}
.nf__form {
  box-sizing: border-box;
  padding: 16px 16px 32px;
}
.readonly {
  color: var(--color-text-1);
}
.nf__sender {
  width: 100%;
}
</style>
