<script setup lang="ts">
/**
 * 分销商上账（运营商视角）· 1105 原型新增
 * 结算中心 / 结算管理 / 分销商资金 / 分销商上账
 * 手工上账记录列表（模板：卡片列表页）+ 底部主按钮「上账」弹窗（选分销商、填金额，加到其预付款钱包）
 */
import { computed, reactive, ref, watch } from 'vue';
import { MAmount, MCard, MDialog, MEmpty, MFooterBar, MPage, MPickerSheet, MSection, MTag } from '@/components/msc';
import { toast } from '@/utils/feedback';
import { currentOperator, customers, nextId, nowText, store } from '@/data/store';
import { POSTING_STATUS } from '@/data/types';

// 伞下可上账的分销商
const options = customers.map((c) => ({ text: c.name, value: c.code }));

const show = ref(false);
// 分销商选择：对话框 teleport 在 body、底部弹窗在手机外壳内，层级会被对话框盖住，
// 所以选择时先收起对话框、选完（或取消）再打开
const showPicker = ref(false);
const openPicker = () => {
  show.value = false;
  showPicker.value = true;
};
watch(showPicker, (v) => {
  if (!v) show.value = true;
});
const customerText = computed(() => options.find((o) => o.value === form.customerCode)?.text ?? '');
const form = reactive({ customerCode: '', amount: '' });

const open = () => {
  form.customerCode = '';
  form.amount = '';
  show.value = true;
};

const submit = () => {
  if (!form.customerCode) {
    toast('请选择分销商');
    return false;
  }
  const n = Number(form.amount);
  if (!form.amount || Number.isNaN(n) || n <= 0) {
    toast('请输入正确的上账金额');
    return false;
  }
  const c = customers.find((x) => x.code === form.customerCode)!;
  store.postings.unshift({
    id: nextId('p'),
    customerCode: c.code,
    customerName: c.name,
    amount: n,
    status: 'processing',
    time: nowText(),
    source: '手工上账',
  });
  // 同步进该分销商在当前运营商伞下的预付款钱包
  const acc = store.accounts.find((a) => a.operatorCode === currentOperator.code);
  const prepay = acc?.wallets.find((w) => w.type === 'prepay');
  if (prepay) prepay.buckets[0].balance += n;
  toast.success('上账已提交');
  return true;
};
</script>

<template>
  <MPage title="分销商上账">
    <MSection title="手工上账记录">
      <template #extra>共 {{ store.postings.length }} 条</template>

      <MEmpty v-if="!store.postings.length" description="暂无上账记录" />

      <MCard v-for="p in store.postings" :key="p.id">
        <template #header>
          <div class="pt-head">
            <div class="pt-head__title">
              <span class="pt-head__name">{{ p.customerName }}</span>
              <MTag :color="POSTING_STATUS[p.status].color">{{ POSTING_STATUS[p.status].text }}</MTag>
            </div>
            <p class="pt-head__time">上账时间 {{ p.time }} {{ p.source }}</p>
          </div>
          <MAmount class="pt-head__amt" :value="p.amount" size="md" show-plus tone="danger" />
        </template>


      </MCard>
    </MSection>

    <MDialog v-model:show="show" title="分销商上账" confirm-text="提交" :before-confirm="submit">
      <div class="pt-form">
        <van-field
          :model-value="customerText"
          label="选择分销商"
          placeholder="请选择"
          required
          readonly
          is-link
          @click="openPicker"
        />
        <van-field v-model="form.amount" label="上账金额" type="number" placeholder="请输入金额" :border="false" />
        <p class="m-dialog__warn pt-form__tip">此金额将直接加到对应分销商的预付款钱包余额</p>
      </div>
    </MDialog>

    <MPickerSheet
      v-model:show="showPicker"
      v-model="form.customerCode"
      title="选择分销商"
      :options="options"
      searchable
      search-placeholder="搜索分销商"
    />

    <template #footer>
      <MFooterBar>
        <van-button type="primary" @click="open">上账</van-button>
      </MFooterBar>
    </template>
  </MPage>
</template>

<style scoped>
.pt-head {
  flex: 1;
  min-width: 0;
}

/* 名称 + 状态 tag 同行，间距 8；放不下时换行 */
.pt-head__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
}

.pt-head__name {
  min-width: 0;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  word-break: break-all;
}

.pt-head__amt {
  flex: none;
  align-self: center;
}

.pt-head__time {
  margin-top: 2px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.pt-form {
  text-align: left;
}

.pt-form :deep(.van-field) {
  padding: 10px 0;
}

.pt-form__tip {
  margin-top: 4px;
}
</style>
