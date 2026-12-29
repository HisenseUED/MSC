<script setup lang="ts">
/** 发布范围·导入门店弹窗：下载模板 → 上传文件（模拟进度）→ 确定 */
import { onBeforeUnmount, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconCheckCircleFill, IconDownload } from '@arco-iconbox/vue-pangea-mobile';
import { downloadXls } from '@/utils/export';

const props = withDefaults(
  defineProps<{ tplName?: string; tplCols?: string[]; tplRows?: string[][]; subject?: string }>(),
  {
    subject: '门店信息',
    tplName: '门店信息导入模板',
    tplCols: () => ['序号', '*营销中心', '*办事处', 'BD', 'BU', '门店名称', '*门店CIS编码'],
    tplRows: () => [[], [], []],
  },
);
const emit = defineEmits<{ (e: 'confirm', name: string): void }>();

const visible = ref(false);
/** upload 上传 / success 导入成功 / fail 导入失败（演示：文件名含「失败」「fail」「error」即模拟失败） */
const stage = ref<'upload' | 'success' | 'fail'>('upload');
const RESULT = { total: 1265, ok: 1250, fail: 15 };
const fmt = (n: number) => n.toLocaleString('en-US');
const fileInput = ref<HTMLInputElement>();
const fileName = ref('');
const percent = ref(0);
const uploading = ref(false);
let timer: ReturnType<typeof setInterval> | null = null;

function reset() {
  stage.value = 'upload';
  if (timer) clearInterval(timer);
  timer = null;
  fileName.value = '';
  percent.value = 0;
  uploading.value = false;
  if (fileInput.value) fileInput.value.value = '';
}
function open() {
  reset();
  visible.value = true;
}
defineExpose({ open });
onBeforeUnmount(() => timer && clearInterval(timer));

function downloadTpl() {
  downloadXls(props.tplName + '.xls', props.tplCols, props.tplRows);
  Message.success(`模板已下载：${props.tplName}.xls`);
}
function onPick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  fileName.value = f.name;
  percent.value = 0;
  uploading.value = true;
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    percent.value = Math.min(100, percent.value + 7 + Math.random() * 11);
    if (percent.value >= 100) {
      percent.value = 100;
      uploading.value = false;
      if (timer) clearInterval(timer);
    }
  }, 90);
}
const FAIL_REASONS = ['门店CIS编码不存在', '营销中心与门店不匹配', '必填项「门店名称」为空', '门店CIS编码重复'];
function downloadFail() {
  downloadXls(
    '导入失败数据.xls',
    ['行号', '失败原因'],
    Array.from({ length: RESULT.fail }, (_, i) => [i * 83 + 7, FAIL_REASONS[i % FAIL_REASONS.length]]),
  );
  Message.success(`已下载失败数据（${RESULT.fail} 条）`);
}
/** 点「确定」：校验文件 → 进入导入结果态（弹窗不关闭） */
function onOk() {
  if (!fileName.value || uploading.value) {
    Message.warning(`请先上传按模板完善的${props.subject}文件`);
    return;
  }
  stage.value = /失败|fail|error/i.test(fileName.value) ? 'fail' : 'success';
}
/** 结果态「完成」：成功才回传文件；失败视为整批未导入 */
function onDone() {
  if (stage.value === 'success') emit('confirm', fileName.value);
  visible.value = false;
}
</script>

<template>
  <a-modal
    v-model:visible="visible"
    :title="stage === 'upload' ? '导入' : '导入结果'"
    title-align="start"
    :width="520"
    modal-class="pg-modal" align-center
    unmount-on-close
    :mask-closable="stage === 'upload'"
  >
    <a-alert v-if="stage === 'fail'" type="error" class="pg-modal-alert">
      <template #title>有 {{ RESULT.fail }} 条数据未能导入</template>
      可下载失败清单，查看具体失败原因，请修正后重新上传全部数据。
    </a-alert>
    <template v-if="stage === 'upload'">
      <div class="pg-imp__step">1. 上传{{ subject }}，需要先下载模板：</div>
      <a-button class="pg-imp__btn" @click="downloadTpl">模板下载</a-button>
      <div class="pg-imp__step">2. 完善模板信息后，上传文件：</div>
      <a-button v-if="!fileName" type="primary" class="pg-imp__btn" @click="fileInput?.click()">点击上传</a-button>
      <input ref="fileInput" type="file" accept=".xls,.xlsx,.csv" class="pg-imp__file" @change="onPick" />
      <div v-if="fileName" class="pg-imp__prog">
        <div class="pg-imp__name">{{ fileName }}</div>
        <a-progress :percent="percent / 100" :show-text="false" size="small" />
        <div v-if="!uploading" class="pg-imp__ok">已上传成功</div>
      </div>
      <div v-else class="pg-imp__tip">尚未选择文件</div>
    </template>

    <!-- 导入结果：成功只显示图标 + 标题；失败顶部全局提示 + 统计 -->
    <div v-else class="pg-imp__result">
      <IconCheckCircleFill class="pg-imp__ico" />
      <div class="pg-imp__rtitle">{{ stage === 'success' ? '数据导入成功' : '数据导入完成' }}</div>
      <template v-if="stage === 'fail'">
        <div class="pg-imp__rdesc">文件「{{ fileName }}」已处理完毕</div>
        <div class="pg-imp__stats">
          <div class="pg-imp__stat"><b>{{ fmt(RESULT.total) }}</b><span>数据总条数</span></div>
          <div class="pg-imp__stat is-ok"><b>{{ fmt(RESULT.ok) }}</b><span>导入成功</span></div>
          <div class="pg-imp__stat is-fail"><b>{{ fmt(RESULT.fail) }}</b><span>导入失败</span></div>
        </div>
      </template>
    </div>

    <template #footer>
      <template v-if="stage === 'upload'">
        <a-button @click="visible = false">取消</a-button>
        <a-button type="primary" @click="onOk">确定</a-button>
      </template>
      <template v-else-if="stage === 'fail'">
        <a-button @click="reset">重新上传</a-button>
        <a-button @click="downloadFail">
          <template #icon><IconDownload /></template>下载失败数据（{{ RESULT.fail }} 条）
        </a-button>
        <a-button type="primary" @click="onDone">完成</a-button>
      </template>
      <a-button v-else type="primary" @click="onDone">完成</a-button>
    </template>
  </a-modal>
</template>
<style scoped>
.pg-imp__step {
  margin-bottom: 8px;
  font-size: 14px;
  color: var(--color-text-1);
}
.pg-imp__btn {
  margin-bottom: 20px;
}
.pg-imp__file {
  display: none;
}
.pg-imp__tip {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-imp__name {
  margin-bottom: 4px;
  font-size: 13px;
  color: var(--color-text-2);
}
.pg-imp__ok {
  margin-top: 4px;
  font-size: 12px;
  color: rgb(var(--green-6));
}
.pg-imp__result {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.pg-imp__ico {
  font-size: 48px;
  color: rgb(var(--primary-6));
}
.pg-imp__rtitle {
  margin-top: 12px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--color-text-1);
}
.pg-imp__rdesc {
  margin-top: 4px;
  font-size: 13px;
  color: var(--color-text-3);
}
.pg-imp__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  width: 100%;
  margin-top: 16px;
}
.pg-imp__stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 12px 8px;
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-large);
  background: var(--color-bg-1);
}
.pg-imp__stat b {
  font-size: 20px;
  line-height: 28px;
  color: var(--color-text-1);
}
.pg-imp__stat span {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-imp__stat.is-ok b {
  color: rgb(var(--green-6));
}
.pg-imp__stat.is-fail b {
  color: rgb(var(--red-6));
}
</style>
