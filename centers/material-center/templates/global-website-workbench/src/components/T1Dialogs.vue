<script setup lang="ts">
import { isEn, t } from '@/i18n';
import Tr from '@/i18n/Tr.vue';
/** 全球派发「再次发送」与「关闭需求」弹窗（工作台行内 / 详情页页头共用） */
import { computed, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import { ALL_T1, t1Countries, type T1Row } from '@/data/mock';
import { closeT1, resendT1 } from '@/store/demand';

const target = ref<T1Row | null>(null);
const resendVisible = ref(false);
const closeVisible = ref(false);
const doneVisible = ref(false);
const date = ref('');
const dateError = ref('');

const find = (id: string) => ALL_T1.find((x) => x.id === id) ?? null;
const countries = computed(() => (target.value ? t1Countries(target.value) : []));
const first = computed(() => countries.value[0]);

function openResend(id: string) {
  target.value = find(id);
  if (!target.value) return;
  date.value = target.value.deadline;
  dateError.value = '';
  resendVisible.value = true;
}
function openClose(id: string) {
  target.value = find(id);
  if (target.value) closeVisible.value = true;
}
function doResend() {
  if (!date.value) {
    dateError.value = t('请选择延期审批截止日期');
    Message.error(t('请选择延期审批截止日期'));
    return false;
  }
  if (target.value) resendT1(target.value, date.value);
  doneVisible.value = true;
  return true;
}
function doClose() {
  if (target.value) closeT1(target.value);
  return true;
}
defineExpose({ openResend, openClose });
</script>

<template>
  <a-modal
    v-model:visible="resendVisible"
    :title="t('再次发送 · 延期审批截止日期')"
    title-align="start"
    modal-class="pg-modal"
    :width="520"
    :ok-text="t('发送')"
    :on-before-ok="doResend"
  >
    <a-alert v-if="first" class="pg-modal-alert">
      <Tr k="表单将单独发送至 {who}（{email}）。">
        <template #who><b>{{ countries.map((x) => t(x.n)).join(isEn() ? ', ' : '、') }} / {{ t(first.m) }}</b></template>
        <template #email>{{ first.e }}</template>
      </Tr>
      <br />
      {{ t('发送后状态变更为「延期待确认」，并新增「区域负责人延期审批截至日期」字段。') }}
    </a-alert>
    <a-form layout="vertical" :model="{ date }">
      <a-form-item :label="t('区域负责人延期审批截至日期')" required :validate-status="dateError ? 'error' : undefined" :help="dateError">
        <a-date-picker v-model="date" style="width: 100%" @change="dateError = ''" />
      </a-form-item>
    </a-form>
  </a-modal>

  <a-modal v-model:visible="doneVisible" :title="t('发送成功')" title-align="start" modal-class="pg-modal" :width="520" :footer="false">
    <template v-if="first">
      <p class="text">
        <Tr k="已单独发送至区域负责人邮箱：{who}（{email}），覆盖 {countries}。">
          <template #who>{{ t(first.m) }}</template>
          <template #email>{{ first.e }}</template>
          <template #countries>{{ countries.map((x) => t(x.n)).join(isEn() ? ', ' : '、') }}</template>
        </Tr>
      </p>
      <p class="text">{{ t('当前状态：延期待确认。') }}</p>
    </template>
    <div class="foot"><a-button type="primary" @click="doneVisible = false">{{ t('知道了') }}</a-button></div>
  </a-modal>

  <a-modal
    v-model:visible="closeVisible"
    :title="t('关闭需求')"
    title-align="start"
    modal-class="pg-modal"
    :width="520"
    :ok-text="t('确认关闭')"
    :ok-button-props="{ status: 'danger' }"
    :on-before-ok="doClose"
  >
    <p v-if="target" class="text">
      {{ t('确认关闭「{name}」（{id}）？关闭后需求状态变更为「废止」，区域负责人无法再确认，记录保留在需求管理中可查。', { name: t(target.name), id: target.id }) }}
    </p>
  </a-modal>
</template>

<style scoped>
.text {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
}
.text + .text {
  margin-top: 8px;
}
.foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
