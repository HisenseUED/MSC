<script setup lang="ts">
import { t } from '@/i18n';
/**
 * 新建需求 -【区域提交】（还原《海外官网.html》renderT2New / submitT2）
 * 区域负责人发起：基本信息 + 站点与具体页面链接成对结构 + 素材附件。
 */
import { computed, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Message, Modal } from '@arco-design/web-vue';
import { IconPlus, IconDelete } from '@arco-design/web-vue/es/icon';
import FormPageHead from '@/components/FormPageHead.vue';
import FormPageShell from '@/components/FormPageShell.vue';
import PageSection from '@/components/PageSection.vue';
import MscAttachmentUpload, { type MscAttachmentFile } from '@/components/msc/MscAttachmentUpload.vue';
import { session } from '@/store/session';
import { nowStr } from '@/store/demand';
import { ALL_T2, COUNTRIES, T2_SECTIONS, T2_TYPES, managerRegion, seq, type T2Row } from '@/data/mock';

const router = useRouter();
const manager = session.manager;
const region = managerRegion(manager);
const mgrCountry = COUNTRIES.find((c) => c.m === manager) ?? COUNTRIES[0];
const idPreview = computed(() => `LO-${mgrCountry.c}-${String(seq.t2 + 1).padStart(3, '0')}`);

/** 站点选项：发起区域内各国第一个官网链接 */
const siteOptions = Array.from(
  new Set(COUNTRIES.filter((c) => c.r === region).map((c) => c.s[0]?.u).filter((u): u is string => !!u)),
);

interface SiteBlock {
  id: number;
  site: string;
  urls: string[];
}
let blockSeed = 1;
const newBlock = (): SiteBlock => ({ id: blockSeed++, site: '', urls: [''] });

const form = reactive({
  name: '',
  section: T2_SECTIONS[0],
  type: T2_TYPES[0],
  expect: '2026-11-28',
  offline: '2026-12-05' as string,
  longterm: false,
  blocks: [newBlock()] as SiteBlock[],
  desc: '',
});
const files = ref<MscAttachmentFile[]>([]);
const formRef = ref();
const isRenew = computed(() => form.type === '翻新');

watch(
  () => form.type,
  () => formRef.value?.clearValidate('blocks'),
);

/* ───── 站点块 ───── */
const addBlock = () => form.blocks.push(newBlock());
const removeBlock = (i: number) => form.blocks.length > 1 && form.blocks.splice(i, 1);
const addUrl = (b: SiteBlock) => b.urls.push('');
const removeUrl = (b: SiteBlock, j: number) => {
  b.urls.splice(j, 1);
  if (!b.urls.length) b.urls.push('');
};
/** 末行回车追加新行，非末行回车下移（原型：sbUrlKeydown） */
const onUrlEnter = (b: SiteBlock, j: number, e: Event) => {
  if (j === b.urls.length - 1) {
    b.urls.push('');
    setTimeout(() => {
      const inputs = (e.target as HTMLElement).closest('.sb-urls')?.querySelectorAll('input');
      (inputs?.[inputs.length - 1] as HTMLElement | undefined)?.focus();
    });
  } else {
    const inputs = (e.target as HTMLElement).closest('.sb-urls')?.querySelectorAll('input');
    (inputs?.[j + 1] as HTMLElement | undefined)?.focus();
  }
};

/* ───── 附件 ───── */
const ACCEPT = ['psd', 'ai', 'png', 'jpg', 'jpeg', 'svg', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'mp4', 'mov', 'zip', 'rar'];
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
  expect: [{ required: true, message: t('请选择计划更新时间') }],
  offline: [
    {
      validator: (v: string | undefined, cb: Cb) => (form.longterm || v ? cb() : cb(t('请选择计划下线时间或勾选长期存在'))),
    },
  ],
  blocks: [
    {
      validator: (_v: unknown, cb: Cb) => (form.blocks.some((b) => b.site) ? cb() : cb(t('请至少选择 1 个站点'))),
    },
  ],
  desc: [{ required: true, message: t('请填写需求描述') }],
  files: [
    {
      validator: (_v: unknown, cb: Cb) => (files.value.length ? cb() : cb(t('请上传设计素材 / 本地化内容素材'))),
    },
  ],
}));

const formModel = computed(() => ({
  name: form.name,
  expect: form.expect,
  offline: form.longterm ? 'long' : form.offline,
  blocks: form.blocks.map((b) => b.site).join(','),
  desc: form.desc,
  files: files.value.length,
}));

const confirmLeave = () => {
  Modal.confirm({
    title: t('提示'),
    content: t('返回之后当前页面信息将无法保存，是否确认？'),
    okText: t('确认'),
    cancelText: t('取消'),
    onOk: () => router.push('/workbench'),
  });
};
const saveDraft = () => Message.success(t('已暂存草稿'));

const submit = async () => {
  const errors = await formRef.value?.validate();
  if (errors) {
    Message.error(t('请完善表单必填项'));
    return;
  }
  seq.t2 += 1;
  const pages = form.blocks.filter((b) => b.site).map((b) => ({ site: b.site, urls: isRenew.value ? b.urls.map((u) => u.trim()).filter(Boolean) : [] }));
  const row: T2Row = {
    id: `LO-${mgrCountry.c}-${String(seq.t2).padStart(3, '0')}`,
    name: form.name.trim(),
    type: form.type,
    section: form.section,
    c: mgrCountry.c,
    expectDate: form.expect,
    offline: { date: form.longterm ? '' : form.offline, longterm: form.longterm },
    urls: pages.flatMap((p) => p.urls).join('\n'),
    desc: form.desc.trim(),
    sites: pages.map((p) => p.site),
    pages,
    previews: [],
    attachments: files.value.map((x) => ({ name: x.name, size: '' })),
    feedbacks: [],
    online: null,
    opsName: '刘扬',
    manager,
    createdAt: nowStr(),
    updatedAt: nowStr(),
    status: 'wait',
    logs: [{ t: nowStr(), a: '区域负责人创建并提交需求，状态：待运营确认' }],
  };
  ALL_T2.unshift(row);
  Message.success(t('需求已提交，可在当地需求工作台查看'));
  router.push('/workbench');
};
</script>

<template>
  <FormPageShell>
    <template #head>
    <FormPageHead
      :title="t('新建需求 - 【区域提交】')"
      :role-text="t('{m}（区域负责人）', { m: t(manager) })"
      :hint="t('由区域发起并提交，提交后可在当地需求工作台查看；总部负责人可看到全部区域提交需求')"
      @back="confirmLeave"
    >
      <a-button @click="confirmLeave">{{ t('取消') }}</a-button>
      <a-button @click="saveDraft">{{ t('暂存') }}</a-button>
      <a-button type="primary" @click="submit">{{ t('提交') }}</a-button>
    </FormPageHead>
    </template>

    <a-form ref="formRef" :model="formModel" :rules="rules" layout="vertical" class="nf__form">
      <PageSection :title="t('需求基本信息')">
        <a-row :gutter="24">
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('需求编号')" :tooltip="t('系统生成：前缀 LO-国家简写-序号（如 LO-HK-007），序号按提交顺序递增，国家取自区域负责人对接站点')">
              <span class="readonly">{{ t('{id}（提交后生成）', { id: idPreview }) }}</span>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('区域负责人')"><span class="readonly">{{ t(manager) }}</span></a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('发起区域')"><span class="readonly">{{ t('{region}（按发起人所属组自动写入）', { region: t(region) }) }}</span></a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="name" :label="t('需求名称')" required>
              <a-input v-model="form.name" :max-length="30" show-word-limit :placeholder="t('请输入需求名称（≤30字）')" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('页面板块')" required :tooltip="t('活动落地页 / 主题页 / 节日页计入「区域提交」统计，其余计入其他类型统计')">
              <a-select v-model="form.section">
                <a-option v-for="o in T2_SECTIONS" :key="o" :value="o">{{ t(o) }}</a-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item :label="t('需求类型')" required :tooltip="t('新增为新建页面，无需填写具体页面链接；翻新为维护既有页面，选翻新后每个站点会展开「具体页面链接」输入框')">
              <a-select v-model="form.type">
                <a-option v-for="o in T2_TYPES" :key="o" :value="o">{{ t(o) }}</a-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="expect" :label="t('计划更新时间')" required :tooltip="t('距提交日不少于 3 个工作日、不超 15 个工作日')">
              <a-date-picker v-model="form.expect" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8">
            <a-form-item field="offline" :label="t('计划下线时间')" :tooltip="t('可选具体日期，或勾选「长期存在」表示不下线')">
              <div class="offline">
                <a-date-picker v-model="form.offline" :disabled="form.longterm" style="flex: 1" />
                <a-checkbox v-model="form.longterm">{{ t('长期存在') }}</a-checkbox>
              </div>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item
              field="blocks"
              :label="t('站点选择')"
              required
              :tooltip="t('选「翻新」时每个站点下方自动出现「具体页面链接」，可粘贴多条（非必填，回车即可新增一行）；需更新其他站点时点「+ 增加站点」')"
            >
              <div class="sites">
                <div v-for="(b, i) in form.blocks" :key="b.id" class="site-block">
                  <div class="site-block__head">
                    <span class="site-block__idx">{{ t('站点 {n}', { n: i + 1 }) }}</span>
                    <a-select v-model="b.site" :placeholder="t('请选择官网链接')" allow-clear style="max-width: 420px">
                      <a-option v-for="u in siteOptions" :key="u" :value="u">{{ u }}</a-option>
                    </a-select>
                    <a-link v-if="form.blocks.length > 1" status="danger" @click="removeBlock(i)">{{ t('移除') }}</a-link>
                  </div>
                  <div v-if="isRenew" class="sb-urls">
                    <div class="sb-urls__label">{{ t('具体页面链接') }}<span>{{ t('（非必填，可粘贴多个）') }}</span></div>
                    <div v-for="(_u, j) in b.urls" :key="j" class="sb-urls__row">
                      <span class="sb-urls__idx">{{ j + 1 }}.</span>
                      <a-input
                        v-model="b.urls[j]"
                        :placeholder="t('粘贴具体页面链接，如 https://www.hisense.com.hk/promo/xxx')"
                        @press-enter="onUrlEnter(b, j, $event)"
                      />
                      <a-button type="text" size="small" status="danger" :aria-label="t('删除链接')" @click="removeUrl(b, j)">
                        <template #icon><IconDelete /></template>
                      </a-button>
                    </div>
                    <a-button size="small" @click="addUrl(b)">
                      <template #icon><IconPlus /></template>
                      {{ t('添加页面链接') }}
                    </a-button>
                  </div>
                </div>
                <a-button size="small" @click="addBlock">
                  <template #icon><IconPlus /></template>
                  {{ t('增加站点') }}
                </a-button>
              </div>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item field="desc" :label="t('需求描述')" required>
              <a-textarea v-model="form.desc" :auto-size="{ minRows: 3, maxRows: 6 }" :placeholder="t('请写明变更前与变更后的差异')" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item field="files" hide-label>
              <MscAttachmentUpload
                v-model:file-list="files"
                :label="t('设计素材 / 本地化内容素材')"
                :tooltip="t('活动类首屏 3840×2160，Banner 按 2 倍尺寸上传')"
                required
                :accept="ACCEPT"
                :max-size-m-b="100"
                @upload="onUpload"
                @preview="onFileAction('预览')"
                @download="onFileAction('下载')"
                @batch-download="onFileAction('批量下载')"
              />
            </a-form-item>
          </a-col>
        </a-row>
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
.offline {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.sites {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
  width: 100%;
}
.site-block {
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
}
.site-block__head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.site-block__idx {
  flex-shrink: 0;
  font-weight: 500;
  color: var(--color-text-1);
}
.sb-urls {
  margin-top: 12px;
}
.sb-urls__label {
  margin-bottom: 8px;
  font-size: 12px;
  color: var(--color-text-2);
}
.sb-urls__label span {
  color: var(--color-text-3);
}
.sb-urls__row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.sb-urls__idx {
  width: 20px;
  color: var(--color-text-3);
}
</style>
