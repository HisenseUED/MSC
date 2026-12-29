<script setup lang="ts">
import { t } from '@/i18n';
/**
 * 区域提交需求详情（还原《海外官网.html》renderT2Detail / t2Actions）
 * 各阶段触发表单统一抽到最上方：待上线进入即展示「发布确认信息」；运营 wait 阶段点按钮展开「效果预览」填写区；
 * 意见反馈 / 修改反馈 / 补充资料 / 驳回 均为弹窗，提交后记录在页面最下方的「意见反馈记录」表格里。
 */
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import { IconDelete, IconPlus } from '@arco-design/web-vue/es/icon';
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
import MscAttachmentUpload, { type MscAttachmentFile } from '@/components/msc/MscAttachmentUpload.vue';
import { session } from '@/store/session';
import {
  confirmT2,
  resubmitT2,
  submitT2Feedback,
  submitT2Fix,
  submitT2Preview,
  submitT2Publish,
  submitT2Reject,
  submitT2Supplement,
} from '@/store/demand';
import { ALL_T2, T2_STATUS, countryByCode, type Attachment } from '@/data/mock';

const route = useRoute();
const router = useRouter();

const f = computed(() => ALL_T2.find((x) => x.id === String(route.params.id)));
const meta = computed(() => (f.value ? T2_STATUS[f.value.status] : null));
const c = computed(() => (f.value ? countryByCode(f.value.c) : null));
const role = computed(() => session.role);

/* ───── 内联表单（效果预览、上线发布） ───── */
type Inline = 'pub' | 'pubClosed' | null;
const inline = ref<Inline>(null);
const errors = reactive<Record<string, string>>({});
const clearErrors = () => Object.keys(errors).forEach((k) => delete errors[k]);
const setInline = (v: Inline) => {
  clearErrors();
  inline.value = v;
};

const pvUrls = ref<string[]>(['']);
const pvFiles = ref<MscAttachmentFile[]>([]);
const fbText = ref('');
const fbFiles = ref<MscAttachmentFile[]>([]);
const fixUrl = ref('');
const fixText = ref('');
const rejText = ref('');
const supText = ref('');
const supFiles = ref<MscAttachmentFile[]>([]);
const pubDate = ref('2026-11-10');
const pubLink = ref('');
const pubFiles = ref<MscAttachmentFile[]>([]);
const toAtt = (list: MscAttachmentFile[]): Attachment[] => list.map((x) => ({ name: x.name, size: '' }));

/** 待上线阶段进入详情即展示上线发布表单（取消后收起，页头「上线发布」可再次展开） */
const pubOpen = computed(() => !!f.value && (inline.value === 'pub' || (f.value.status === 'confirmed' && inline.value !== 'pubClosed')));

/* ───── 动作（对应原型 t2Actions） ───── */
interface Act {
  key: string;
  label: string;
  primary?: boolean;
  run: () => void;
}
const actions = computed<Act[]>(() => {
  const rec = f.value;
  if (!rec) return [];
  const st = rec.status;
  const a: Act[] = [];
  if (role.value === 'regional') {
    if (st === 'review') {
      a.push({ key: 'confirm', label: t('确认'), primary: true, run: () => confirmT2(rec) });
      a.push({ key: 'fb', label: t('意见反馈'), run: openFb });
    } else if (st === 'supplement') {
      a.push({ key: 'sup', label: t('补充资料'), primary: true, run: openSup });
    } else if (st === 'rejected') {
      a.push({ key: 'resubmit', label: t('修改后重新提交'), primary: true, run: () => resubmitT2(rec) });
    }
    return a;
  }
  if (role.value !== 'ops') return a;
  if (st === 'wait') {
    a.push({ key: 'pv', label: t('确认并提交效果预览'), primary: true, run: openPv });
    a.push({ key: 'fb', label: t('意见反馈'), run: openFb });
    a.push({ key: 'reject', label: t('驳回'), run: openReject });
  } else if (st === 'modify') a.push({ key: 'fix', label: t('修改反馈'), run: openFix });
  else if (st === 'confirmed') a.push({ key: 'pub', label: t('上线发布'), primary: true, run: () => setInline('pub') });
  return a;
});
/** 按钮组：返回在最左，主按钮（同组仅一个）放最右侧，其余保持原顺序 */
const orderedActions = computed(() => [...actions.value.filter((a) => !a.primary), ...actions.value.filter((a) => a.primary)]);

/** 效果预览：弹窗里填写，点「提交审核」后提交；校验未通过弹窗保持打开 */
const pvVisible = ref(false);
function openPv() {
  clearErrors();
  pvUrls.value = [''];
  pvFiles.value = [];
  pvVisible.value = true;
}
function doPv(): boolean {
  const rec = f.value;
  if (!rec) return false;
  const urls = pvUrls.value.map((u) => u.trim()).filter(Boolean);
  if (!urls.length) {
    Message.error(t('请至少添加 1 条效果预览链接'));
    return false;
  }
  submitT2Preview(rec, urls, toAtt(pvFiles.value));
  return true;
}
/* ───── 意见反馈 / 修改反馈 / 补充资料 / 驳回：弹窗，提交后记录在页面最下方的表格里 ───── */
const fbVisible = ref(false);
const fixVisible = ref(false);
const rejectVisible = ref(false);
const supVisible = ref(false);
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
  fixVisible.value = true;
}
function openReject() {
  clearErrors();
  rejText.value = '';
  rejectVisible.value = true;
}
function openSup() {
  clearErrors();
  supText.value = '';
  supFiles.value = [];
  supVisible.value = true;
}
/** 以下四个提交函数：返回 false = 校验未通过，弹窗保持打开 */
function doFb(): boolean {
  const rec = f.value;
  if (!rec) return false;
  if (!fbText.value.trim() && !fbFiles.value.length) {
    Message.error(role.value === 'ops' ? t('补充材料要求与附件至少填写一项') : t('意见反馈与附件至少填写一项'));
    return false;
  }
  submitT2Feedback(rec, role.value, fbText.value.trim(), toAtt(fbFiles.value));
  return true;
}
function doSup(): boolean {
  const rec = f.value;
  if (!rec) return false;
  if (!supText.value.trim() && !supFiles.value.length) {
    Message.error(t('补充说明与附件至少填写一项'));
    return false;
  }
  submitT2Supplement(rec, supText.value.trim(), toAtt(supFiles.value));
  return true;
}
function doReject(): boolean {
  const rec = f.value;
  if (!rec) return false;
  clearErrors();
  if (!rejText.value.trim()) {
    errors.rej = t('请填写驳回原因');
    return false;
  }
  submitT2Reject(rec, rejText.value.trim());
  return true;
}
function doFix(): boolean {
  const rec = f.value;
  if (!rec) return false;
  clearErrors();
  if (!fixUrl.value.trim()) {
    errors.fixUrl = t('请贴入修改后链接');
    return false;
  }
  submitT2Fix(rec, fixUrl.value.trim(), fixText.value.trim());
  return true;
}
function doPub() {
  const rec = f.value;
  if (!rec) return;
  clearErrors();
  if (!pubDate.value) errors.pubDate = t('请选择上线日期');
  if (!pubLink.value.trim()) errors.pubLink = t('请填写上线链接');
  if (Object.keys(errors).length) return;
  submitT2Publish(rec, pubDate.value, pubLink.value.trim(), pubFiles.value[0]?.name ?? '');
  pubLink.value = '';
  pubFiles.value = [];
  setInline(null);
}

const showPub = computed(() => !!f.value && (f.value.status === 'online' || !!f.value.online));
const showPreview = computed(() => !!f.value && (f.value.previews.length > 0 || !!f.value.reviewFiles?.length));
const offlineText = computed(() => {
  const o = f.value?.offline;
  if (!o) return '—';
  return o.longterm ? t('长期存在') : o.date || '—';
});
const back = () => router.push('/workbench');
</script>

<template>
  <div v-if="!f || !meta || !c" class="d">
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
        { k: t('发起区域'), v: `${t(c.r)} / ${t(c.n)}` },
        { k: t('区域负责人'), v: t(f.manager) },
        { k: t('总部运营'), v: t(f.opsName) },
        { k: t('计划更新时间'), v: f.expectDate },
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
      <a-alert v-if="f.status === 'wait' && role === 'ops'" class="d__alert">
        <b>{{ t('待运营确认：') }}</b>{{ t('区域已提交需求，请点击「确认并提交效果预览」填写效果预览链接与附件后提交审核；若资料不足，请点击「意见反馈」告知区域需补充的材料。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'supplement' && role === 'regional'" type="warning" class="d__alert">
        <b>{{ t('待补充资料：') }}</b>{{ t('总部运营人已说明需补充的材料，请补充后提交，流程重新流转至运营确认。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'review' && role === 'regional'" class="d__alert">
        <b>{{ t('待区域审核：') }}</b>{{ t('请查看效果预览后选择「确认」或「意见反馈」。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'modify' && role === 'ops'" type="warning" class="d__alert">
        <b>{{ t('待运营修改：') }}</b>{{ t('区域已提交意见，请点击「修改反馈」贴入修改后链接并重新提交审核。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'confirmed' && role === 'ops'" class="d__alert">
        <b>{{ t('待上线：') }}</b>{{ t('区域已确认，请在上方「发布确认信息」填写上线日期与链接后发布。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'rejected' && role === 'ops'" type="warning" class="d__alert">
        <b>{{ t('已驳回：') }}</b>{{ t('需求已驳回，等待区域负责人按驳回原因修改后重新提交。') }}
      </a-alert>
      <a-alert v-else-if="f.status === 'rejected' && role === 'regional'" type="warning" class="d__alert">
        <b>{{ t('已驳回：') }}</b>{{ t('总部运营人已驳回该需求，请查看页面下方「意见反馈记录」中的驳回原因，修改后点击「修改后重新提交」。') }}
      </a-alert>

      <div class="d__layout">
        <div class="d__main">
          <!-- 当前阶段触发表单置顶 -->
          <PageSection v-if="pubOpen" :title="t('发布确认信息')">
            <div class="inline">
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
                      <a-input v-model="pubLink" :placeholder="t('https://正式环境URL')" />
                    </a-form-item>
                  </a-col>
                </a-row>
              </a-form>
              <AttachField v-model:files="pubFiles" :label="t('上线截图附件')" :hint="t('桌面 + 移动双端')" />
              <div class="inline__acts">
                <a-button @click="setInline('pubClosed')">{{ t('取消') }}</a-button>
                <a-button type="primary" @click="doPub">{{ t('发布') }}</a-button>
              </div>
            </div>
          </PageSection>

          <PageSection v-if="showPub" :title="t('发布确认信息')">
            <KvGrid v-if="f.online" :columns="2">
              <KvItem :label="t('上线日期')">{{ f.online.date || '—' }}</KvItem>
              <KvItem :label="t('上线链接')">
                <a-link v-if="f.online.link" :href="f.online.link" target="_blank" rel="noopener">{{ f.online.link }}</a-link>
                <template v-else>—</template>
              </KvItem>
              <KvItem :label="t('上线截图附件')" full>{{ f.online.shot ? t(f.online.shot) : t('未上传') }}</KvItem>
            </KvGrid>
            <div v-else class="d__muted">{{ t('尚未记录上线发布信息。') }}</div>
          </PageSection>


          <PageSection :title="t('基础信息')">
            <KvGrid>
              <KvItem :label="t('需求编号')">{{ f.id }}</KvItem>
              <KvItem :label="t('需求名称')">{{ t(f.name) }}</KvItem>
              <KvItem :label="t('当前状态')"><StatusTag :label="meta.label" /></KvItem>
              <KvItem :label="t('需求类型')">{{ t(f.type) }}</KvItem>
              <KvItem :label="t('页面板块')">{{ t(f.section) }}</KvItem>
              <KvItem :label="t('发起区域')">{{ t(c.r) }}</KvItem>
              <KvItem :label="t('区域负责人')">{{ t(f.manager) }} / {{ c.e }}</KvItem>
              <KvItem :label="t('总部运营人')">{{ t(f.opsName) }}</KvItem>
              <KvItem :label="t('计划更新时间')">{{ f.expectDate }}</KvItem>
              <KvItem :label="t('计划下线时间')">{{ offlineText }}</KvItem>
              <KvItem :label="t('站点与待更新页面链接')" full>
                <template v-if="f.pages && f.pages.length">
                  <div v-for="(p, i) in f.pages" :key="i" class="site">
                    {{ p.site || '—' }}
                    <div v-for="u in p.urls" :key="u" class="d__muted">↳ {{ u }}</div>
                  </div>
                </template>
                <template v-else>—</template>
              </KvItem>
              <KvItem :label="t('需求描述')" full>{{ t(f.desc) }}</KvItem>
              <KvItem :label="t('设计素材 / 本地化内容素材')" full><FileLinks :list="f.attachments" /></KvItem>
            </KvGrid>
          </PageSection>

        <!-- 页面最下方（与基础信息同宽，不延伸到右侧流程动态下方） -->
        <div v-if="showPreview || f.feedbacks.length" class="d__records">
          <PageSection v-if="showPreview" :title="t('效果预览')">
            <ul v-if="f.previews.length" class="pv-list">
              <li v-for="(p, i) in f.previews" :key="i">
                <span class="pv-list__link">{{ t('链接 {n}：', { n: i + 1 }) }}<a-link :href="p.url" target="_blank" rel="noopener">{{ p.url }}</a-link></span>
                <span class="pv-list__time">{{ p.time }}</span>
              </li>
            </ul>
            <div v-else class="d__muted">{{ t('尚未提供效果预览') }}</div>
            <div v-if="f.reviewFiles && f.reviewFiles.length" class="pv-files"><FileLinks :list="f.reviewFiles" /></div>
          </PageSection>
          <PageSection v-if="f.feedbacks.length" :title="t('意见反馈记录')">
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
    <!-- 效果预览（总部运营人确认并提交审核） -->
    <FormModal v-model:visible="pvVisible" :title="t('效果预览')" :ok-text="t('提交审核')" :width="720" :before-submit="doPv">
      <a-form layout="vertical" :model="{}">
        <a-form-item :label="t('效果预览')" required>
          <div class="pv-rows">
            <div v-for="(_u, i) in pvUrls" :key="i" class="pv-row">
              <a-input v-model="pvUrls[i]" :placeholder="t('https://效果预览链接 {n}', { n: i + 1 })" />
              <a-button v-if="pvUrls.length > 1" type="text" status="danger" :aria-label="t('删除')" @click="pvUrls.splice(i, 1)">
                <template #icon><IconDelete /></template>
              </a-button>
            </div>
            <a-button size="small" @click="pvUrls.push('')">
              <template #icon><IconPlus /></template>
              {{ t('添加预览链接') }}
            </a-button>
          </div>
        </a-form-item>
      </a-form>
      <AttachField v-model:files="pvFiles" :label="t('效果预览附件')" :hint="t('选填')" />
    </FormModal>
    <!-- 意见反馈（区域负责人）/ 资料补充要求（总部运营人） -->
    <FormModal v-model:visible="fbVisible" :title="t('意见反馈')" :ok-text="role === 'ops' ? t('提交意见') : t('提交反馈')" :width="720" :before-submit="doFb">
      <a-form layout="vertical" :model="{}">
        <a-form-item :label="role === 'ops' ? t('需区域补充的材料') : t('意见反馈内容')" required>
          <a-textarea
            v-model="fbText"
            :auto-size="{ minRows: 3, maxRows: 6 }"
            :placeholder="role === 'ops' ? t('请写明需区域补充哪些材料才能上线') : t('请写明需修改的内容')"
          />
        </a-form-item>
      </a-form>
      <AttachField v-model:files="fbFiles" :label="t('附件')" :hint="t('选填，可上传截图或批注文件')" />
    </FormModal>
    <!-- 修改反馈（总部运营人） -->
    <FormModal v-model:visible="fixVisible" :title="t('修改反馈')" :ok-text="t('提交审核')" :width="520" :before-submit="doFix">
      <a-form layout="vertical" :model="{}">
        <a-form-item :label="t('更新内容 / 修改后链接')" required :validate-status="errors.fixUrl ? 'error' : undefined" :help="errors.fixUrl">
          <a-input v-model="fixUrl" :placeholder="t('https://修改后的预览链接')" />
        </a-form-item>
        <a-form-item :label="t('说明')">
          <a-textarea v-model="fixText" :auto-size="{ minRows: 2, maxRows: 5 }" :placeholder="t('选填')" />
        </a-form-item>
      </a-form>
    </FormModal>
    <!-- 驳回（总部运营人） -->
    <FormModal v-model:visible="rejectVisible" :title="t('驳回需求')" :ok-text="t('提交驳回')" :width="520" :before-submit="doReject">
      <a-form layout="vertical" :model="{}">
        <a-form-item :label="t('驳回原因')" required :validate-status="errors.rej ? 'error' : undefined" :help="errors.rej">
          <a-textarea v-model="rejText" :auto-size="{ minRows: 3, maxRows: 6 }" :placeholder="t('请写明驳回原因与修改要求，区域负责人可据此修改后重新提交')" />
        </a-form-item>
      </a-form>
    </FormModal>
    <!-- 补充资料（区域负责人） -->
    <FormModal v-model:visible="supVisible" :title="t('补充资料')" :ok-text="t('提交补充资料')" :width="720" :before-submit="doSup">
      <a-form layout="vertical" :model="{}">
        <a-form-item :label="t('补充说明')" required>
          <a-textarea v-model="supText" :auto-size="{ minRows: 3, maxRows: 6 }" :placeholder="t('请说明已补充的材料与更新内容')" />
        </a-form-item>
      </a-form>
      <AttachField v-model:files="supFiles" :label="t('补充材料附件')" required :hint="t('需补充的设计素材 / 文案 / 预览截图')" />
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
  font-size: 12px;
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
.site {
  margin-bottom: 6px;
}
.pv-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0;
  margin: 0;
  list-style: none;
}
.pv-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 32px;
  padding: 4px 8px;
  font-size: 13px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.pv-list__link {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  line-height: 22px;
}
.pv-list__time {
  flex-shrink: 0;
  font-size: 12px;
  line-height: 22px;
  color: var(--color-text-3);
}
.pv-rows {
  width: 100%;
}
.pv-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.pv-files {
  margin-top: 12px;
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
