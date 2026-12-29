<script setup lang="ts">
import { t, tJoin, tList } from '@/i18n';
import Tr from '@/i18n/Tr.vue';
/**
 * 全球派发需求详情（还原《海外官网.html》renderT1Detail / t1Actions）
 * 状态 + 角色决定可执行动作与提示条；不可执行的动作不渲染，而非置灰。
 */
import { computed, reactive, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import DetailHead from '@/components/DetailHead.vue';
import FormPageShell from '@/components/FormPageShell.vue';
import StatusTag from '@/components/StatusTag.vue';
import PageSection from '@/components/PageSection.vue';
import KvGrid from '@/components/KvGrid.vue';
import KvItem from '@/components/KvItem.vue';
import FeedbackTable from '@/components/FeedbackTable.vue';
import FormModal from '@/components/FormModal.vue';
import FileLinks from '@/components/FileLinks.vue';
import FlowTimeline from '@/components/FlowTimeline.vue';
import AttachField from '@/components/AttachField.vue';
import T1Dialogs from '@/components/T1Dialogs.vue';
import MscAttachmentUpload, { type MscAttachmentFile } from '@/components/msc/MscAttachmentUpload.vue';
import { session } from '@/store/session';
import { confirmT1, submitT1Feedback, submitT1Fix, submitT1Publish } from '@/store/demand';
import { ALL_T1, T1_STATUS, t1Countries, t1CodesText, t1SiteLines, type Attachment } from '@/data/mock';

const route = useRoute();
const router = useRouter();
const dialogs = ref<InstanceType<typeof T1Dialogs>>();

const f = computed(() => ALL_T1.find((x) => x.id === String(route.params.id)));
const meta = computed(() => (f.value ? T1_STATUS[f.value.status] : null));
const first = computed(() => (f.value ? t1Countries(f.value)[0] : undefined));
const role = computed(() => session.role);

/* ───── 内联表单（仅上线发布；意见反馈 / 修改反馈改为弹窗） ───── */
type Inline = 'pub' | null;
const inline = ref<Inline>(null);
const errors = reactive<Record<string, string>>({});
const clearErrors = () => Object.keys(errors).forEach((k) => delete errors[k]);
const setInline = (v: Inline) => {
  clearErrors();
  inline.value = v;
};

const fbText = ref('');
const fbFiles = ref<MscAttachmentFile[]>([]);
const fixUrl = ref('');
const fixText = ref('');
const fixFiles = ref<MscAttachmentFile[]>([]);
const pubDate = ref('2026-11-10');
const pubLink = ref('');
const pubFiles = ref<MscAttachmentFile[]>([]);
const toAtt = (list: MscAttachmentFile[]): Attachment[] => list.map((x) => ({ name: x.name, size: '' }));

onMounted(() => {
  // 工作台行内「上线发布」：先进入详情再展开发布表单
  if (route.query.act === 'pub' && actions.value.some((a) => a.key === 'pub')) inline.value = 'pub';
});

/* ───── 动作（对应原型 t1Actions） ───── */
interface Act {
  key: string;
  label: string;
  primary?: boolean;
  run: () => void;
}
const actions = computed<Act[]>(() => {
  const st = f.value?.status;
  const rec = f.value;
  if (!rec || !st) return [];
  const a: Act[] = [];
  const fixAct: Act = { key: 'fix', label: t('修改反馈'), run: openFix };
  const pubAct: Act = { key: 'pub', label: t('上线发布'), primary: true, run: () => setInline('pub') };
  if (role.value === 'regional') {
    if (['pending', 'extended', 'second'].includes(st)) {
      a.push({ key: 'confirm', label: t('确认素材正确'), primary: true, run: () => confirmT1(rec, role.value) });
      a.push({ key: 'fb', label: t('素材有误需修改'), run: openFb });
    }
    return a;
  }
  if (role.value === 'ops') {
    if (st === 'modify') a.push(fixAct);
    if (st === 'confirmed') a.push(pubAct);
    return a;
  }
  if (['pending', 'extended'].includes(st)) {
    a.push({ key: 'resend', label: t('再次发送'), run: () => dialogs.value?.openResend(rec.id) });
    a.push({ key: 'close', label: t('关闭'), run: () => dialogs.value?.openClose(rec.id) });
  } else if (st === 'confirmed') a.push(pubAct);
  else if (st === 'modify') a.push(fixAct);
  return a;
});
/** 按钮组：返回在最左，主按钮（同组仅一个）放最右侧，其余保持原顺序 */
const orderedActions = computed(() => [...actions.value.filter((a) => !a.primary), ...actions.value.filter((a) => a.primary)]);

/* ───── 意见反馈 / 修改反馈：弹窗，提交后记录在页面最下方的表格里 ───── */
const fbVisible = ref(false);
const fixVisible = ref(false);
function openFb() {
  clearErrors();
  fbText.value = '';
  fbFiles.value = [];
  fbVisible.value = true;
}
function openFix() {
  clearErrors();
  fixUrl.value = '';
  fixText.value = '';
  fixFiles.value = [];
  fixVisible.value = true;
}
/** 返回 false = 校验未通过，弹窗保持打开 */
function doFb(): boolean {
  const rec = f.value;
  if (!rec) return false;
  clearErrors();
  if (!fbText.value.trim() && !fbFiles.value.length) {
    errors.fb = t('修改意见与附件至少填写一项');
    Message.error(t('修改意见与附件至少填写一项'));
    return false;
  }
  submitT1Feedback(rec, fbText.value.trim(), toAtt(fbFiles.value));
  return true;
}
function doFix(): boolean {
  const rec = f.value;
  if (!rec) return false;
  clearErrors();
  if (!fixUrl.value.trim()) {
    errors.fixUrl = t('请贴入修改后的链接');
    return false;
  }
  submitT1Fix(rec, fixUrl.value.trim(), fixText.value.trim(), toAtt(fixFiles.value));
  return true;
}
function doPub() {
  const rec = f.value;
  if (!rec) return;
  clearErrors();
  if (!pubDate.value) errors.pubDate = t('请选择上线日期');
  if (!pubLink.value.trim()) errors.pubLink = t('请填写上线链接');
  if (Object.keys(errors).length) return;
  submitT1Publish(rec, pubDate.value, pubLink.value.trim(), pubFiles.value[0]?.name ?? '');
  pubLink.value = '';
  pubFiles.value = [];
  setInline(null);
}

const back = () => router.push('/workbench');
</script>

<template>
  <div v-if="!f || !meta" class="d">
    <a-empty :description="t('需求不存在')" class="d__empty" />
    <div class="d__empty-act"><a-button @click="back">{{ t('返回') }}</a-button></div>
  </div>
  <FormPageShell v-else>
    <template #head>
    <DetailHead
      :title="t(f.name)"
      @back="back"
      :meta="[
        { k: t('需求编号'), v: f.id },
        { k: t('发送国家'), v: `${tList(t1CodesText(f))} / ${t(first?.m ?? '')}` },
        { k: t('计划上线'), v: t('{a} 至 {b}', { a: f.launchStart, b: f.launchEnd }) },
        { k: t('审批截止'), v: f.deadline },
      ]"
    >
      <template #tag><StatusTag :label="meta.label" /></template>
      <template #actions>
        <a-button @click="back">{{ t('返回') }}</a-button>
        <a-button v-for="a in orderedActions" :key="a.key" :type="a.primary ? 'primary' : 'secondary'" @click="a.run">{{ a.label }}</a-button>
      </template>
    </DetailHead>
    </template>

    <div class="d__body">
      <!-- 状态提示条（按状态 + 角色） -->
      <a-alert v-if="f.status === 'extended'" type="warning" class="d__alert">
        <b>{{ t('延期待确认：') }}</b>
        <Tr k="总部发起人已再次发送，延期审批截止至 {d}，已单独发送至 {who}（{email}）。">
          <template #d><b>{{ f.extendDeadline || '—' }}</b></template>
          <template #who>{{ t(first?.m ?? '') }}</template>
          <template #email>{{ first?.e }}</template>
        </Tr>
      </a-alert>
      <a-alert v-else-if="f.status === 'modify' && role === 'ops'" class="d__alert">
        <b>{{ t('待修改：') }}</b>{{ t('区域负责人已提交意见反馈，请点击「修改反馈」贴入修改后的链接，再点「提交审核」。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'second' && role === 'regional'" class="d__alert">
        <b>{{ t('已修改待确认：') }}</b>{{ t('总部运营人已提交修改反馈，请确认或再次提出意见。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'second' && role === 'ops'" class="d__alert">
        <b>{{ t('已修改待确认：') }}</b>{{ t('修改反馈已提交，等待区域负责人二次确认，总部运营无需操作。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'abolished'" type="warning" class="d__alert">
        <b>{{ t('废止：') }}</b>{{ t('该需求已由总部发起人关闭，流程终止，不可再确认或上线；记录保留，可在需求管理中查询。') }}
      </a-alert>

      <div class="d__layout">
        <div class="d__main">
          <PageSection :title="t('基础信息')">
            <KvGrid>
              <KvItem :label="t('需求编号')">{{ f.id }}</KvItem>
              <KvItem :label="t('发起人')">{{ t(f.initiator) }}</KvItem>
              <KvItem :label="t('当前状态')"><StatusTag :label="meta.label" /></KvItem>
              <KvItem :label="t('需求名称')">{{ t(f.name) }}</KvItem>
              <KvItem :label="t('需求类型')">{{ tJoin(f.types) }}</KvItem>
              <KvItem :label="t('页面板块')">{{ tJoin(f.sections) }}</KvItem>
              <KvItem :label="t('发送国家')">{{ tList(t1CodesText(f)) }}</KvItem>
              <KvItem :label="t('区域负责人')">{{ t(first?.m ?? '') }} / {{ first?.e }}</KvItem>
              <KvItem :label="t('站点与语言副本')">
                <div v-for="(l, i) in t1SiteLines(f)" :key="i">{{ l }}</div>
              </KvItem>
              <KvItem :label="t('计划上线时间段')">{{ t('{a} 至 {b}', { a: f.launchStart, b: f.launchEnd }) }}</KvItem>
              <KvItem :label="t('区域负责人审批截至日期')">{{ f.deadline }}</KvItem>
              <KvItem :label="t('区域负责人延期审批截至日期')">{{ f.extendDeadline || '—' }}</KvItem>
              <KvItem :label="t('需求描述')" full>{{ t(f.desc) }}</KvItem>
            </KvGrid>
          </PageSection>

          <PageSection :title="t('素材信息')">
            <MscAttachmentUpload
              :file-list="f.attachments.map((a, i) => ({ uid: `a${i}`, name: a.name, size: a.size || '—', status: 'success' as const }))"
              :label="t('附件上传')"
              read-only
              @preview="Message.info(t('预览：原型演示'))"
              @download="Message.info(t('下载：原型演示'))"
              @batch-download="Message.info(t('批量下载：原型演示'))"
            />
          </PageSection>

          <PageSection :title="t('发布确认信息')">
            <div v-if="inline === 'pub'" class="inline">
              <div class="inline__title">{{ t('上线发布') }}</div>
              <a-form layout="vertical" :model="{}">
                <a-row :gutter="24">
                  <a-col :span="12">
                    <a-form-item :label="t('上线日期')" required :validate-status="errors.pubDate ? 'error' : undefined" :help="errors.pubDate">
                      <a-date-picker v-model="pubDate" style="width: 100%" />
                    </a-form-item>
                  </a-col>
                  <a-col :span="12">
                    <a-form-item :label="t('上线链接')" required :validate-status="errors.pubLink ? 'error' : undefined" :help="errors.pubLink">
                      <a-input v-model="pubLink" :placeholder="t('https://正式环境页面地址')" />
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
              <AttachField v-model:files="pubFiles" :label="t('上线截图附件')" :hint="t('桌面 + 移动双端，建议上传')" />
              <div class="inline__acts">
                <a-button @click="setInline(null)">{{ t('取消') }}</a-button>
                <a-button type="primary" @click="doPub">{{ t('提交并闭环') }}</a-button>
              </div>
            </div>
            <KvGrid v-else-if="f.online" :columns="2">
              <KvItem :label="t('上线日期')">{{ f.online.date }}</KvItem>
              <KvItem :label="t('上线链接')"><a-link :href="f.online.link" target="_blank" rel="noopener">{{ f.online.link }}</a-link></KvItem>
              <KvItem :label="t('上线截图')" full>{{ f.online.shot ? t(f.online.shot) : t('未上传') }}</KvItem>
            </KvGrid>
            <div v-else-if="f.status === 'abolished'" class="d__muted">{{ t('该需求已废止，流程终止，无需发布。') }}</div>
            <div v-else class="d__muted">{{ t('尚未发布。区域确认后由总部运营人点击「上线发布」填写上线日期、上线链接与上线截图。') }}</div>
          </PageSection>

        <!-- 页面最下方（与基础信息同宽，不延伸到右侧流程动态下方） -->
        <div v-if="f.feedbacks.length" class="d__records">
          <PageSection :title="t('意见反馈记录')">
            <template #tag>
              <a-tag color="orange" size="small" class="d__count">{{ t('{n} 条', { n: f.feedbacks.length }) }}</a-tag>
            </template>
            <FeedbackTable :list="f.feedbacks" />
          </PageSection>
        </div>
        </div>

        <aside class="d__aside">
          <h2 class="d__aside-title">{{ t('流程动态') }}</h2>
          <FlowTimeline :logs="f.logs" />
        </aside>
      </div>
    </div>
    <T1Dialogs ref="dialogs" />
    <!-- 意见反馈（区域负责人：素材有误需修改） -->
    <FormModal v-model:visible="fbVisible" :title="t('意见反馈')" :ok-text="t('提交意见反馈')" :width="720" :before-submit="doFb">
      <a-form layout="vertical" :model="{}">
        <a-form-item :label="t('修改意见')" required :validate-status="errors.fb ? 'error' : undefined" :help="errors.fb">
          <a-textarea v-model="fbText" :auto-size="{ minRows: 3, maxRows: 6 }" :placeholder="t('请写明需要修改的内容，可只上传附件')" />
        </a-form-item>
      </a-form>
      <AttachField v-model:files="fbFiles" :label="t('意见反馈附件')" :max-size-mb="20" :hint="t('选填，单文件 ≤20MB，最多 5 个')" />
    </FormModal>
    <!-- 修改反馈（总部运营人） -->
    <FormModal v-model:visible="fixVisible" :title="t('修改反馈')" :ok-text="t('提交审核')" :width="720" :before-submit="doFix">
      <a-form layout="vertical" :model="{}">
        <a-form-item :label="t('修改后链接（URL）')" required :validate-status="errors.fixUrl ? 'error' : undefined" :help="errors.fixUrl">
          <a-input v-model="fixUrl" placeholder="https://" />
        </a-form-item>
        <a-form-item :label="t('修改反馈说明')">
          <a-textarea v-model="fixText" :auto-size="{ minRows: 2, maxRows: 5 }" :placeholder="t('说明本次修改内容（选填）')" />
        </a-form-item>
      </a-form>
      <AttachField v-model:files="fixFiles" :label="t('修改后附件')" :hint="t('选填')" />
    </FormModal>
  </FormPageShell>
</template>

<style scoped>
.d {
  min-height: 100%;
  background: var(--color-bg-1);
}
.d__empty {
  padding-top: 120px;
}
.d__empty-act {
  display: flex;
  justify-content: center;
}
.d__body {
  padding: 16px;
}
.d__alert {
  margin-bottom: 16px;
}
.d__layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}
.d__main {
  flex: 1;
  min-width: 0;
}
.d__aside {
  flex-shrink: 0;
  box-sizing: border-box;
  width: 280px;
  padding: 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-large);
}
.d__aside-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.d__records {
  margin-top: 4px;
}
.d__count {
  margin-left: 4px;
}
.d__muted {
  font-size: 13px;
  color: var(--color-text-3);
}
.d__log {
  font-size: 13px;
  line-height: 28px;
  color: var(--color-text-2);
}
.d__log span {
  color: var(--color-text-3);
}
.inline {
  padding: 16px;
  margin-bottom: 12px;
  background: var(--color-fill-1);
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
}
.inline__title {
  margin-bottom: 12px;
  font-weight: 600;
  color: var(--color-text-1);
}
.inline__acts {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}
@media (max-width: 1279px) {
  .d__layout {
    flex-direction: column;
  }
  .d__aside {
    width: 100%;
  }
}
</style>
