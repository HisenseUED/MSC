<script setup lang="ts">
/**
 * 银联商户号管理（运营商视角；模板：卡片列表页）
 * - T+1 / T+0 在线签约（T+0 收万分之五手续费）
 * - 同步签约状态（系统每小时也会自动同步）；签约成功后自动开通预付款 / 充值卡 / 现金钱包
 * - 设为收款账号：仅签约成功的可设，同一商家只能有一个收款账户
 */
import { computed, ref } from 'vue';
import { confirm, toast } from '@/utils/feedback';
import { MActionRow, MCard, MEmpty, MField, MFieldGrid, MFilterBar, MNoticeBar, MPage, MSearch, MSection, MTag } from '@/components/msc';
import { store } from '@/data/store';
import { setReceiving, syncSignStatus } from '@/data/services';
import { SIGN_STATUS, type Merchant } from '@/data/types';


const status = ref('all');
const keyword = ref('');
const statusOptions = [
  { text: '全部申请状态', value: 'all' },
  { text: '签约成功', value: 'success' },
  { text: '审核中', value: 'reviewing' },
  { text: '资料验证失败', value: 'failed' },
];

const list = computed(() =>
  store.merchants.filter((m) => {
    if (status.value !== 'all' && m.status !== status.value) return false;
    const k = keyword.value.trim();
    if (k && !(m.merchantNo ?? '').includes(k) && !m.merchantName.includes(k)) return false;
    return true;
  }),
);

const syncing = ref(false);
const sync = () => {
  syncing.value = true;
  window.setTimeout(() => {
    const n = syncSignStatus();
    syncing.value = false;
    if (n) toast.success(`${n} 个商户号签约成功`);
    else toast('已是最新状态');
  }, 800);
};

// 点击后真实环境自动跳转银联收银台签约页，demo 不展示
const sign = () => toast.info('自动跳转收银台页面，demo不展示');
const makeReceiving = async (m: Merchant) => {
  if (m.status !== 'success') return toast.warning('签约成功后才能设为收款账号');
  const ok = await confirm({
    title: '设为收款账号',
    message: `设置后，电子收银台将使用商户号 ${m.merchantNo} 收款，原收款账户自动取消。`,
  });
  if (!ok) return;
  setReceiving(m.id);
  toast.success('设置成功');
};
</script>

<template>
  <MPage title="银联商户号">
    <template #sticky>
      <MSearch v-model="keyword" bar placeholder="搜索商户号 / 商户名称" />
      <MFilterBar>
        <van-dropdown-item v-model="status" :options="statusOptions" :title-class="status !== 'all' ? 'is-selected' : ''" />
      </MFilterBar>
    </template>

    <MActionRow
      :actions="[
        { key: 'T+1', text: 'T+1日签约' },
        { key: 'T+0', text: 'T+0日签约' },
      ]"
      hint="* T+0 日签约额外加万分之五手续费"
      @click="sign"
    />
    <MSection title="商户号列表" action-text="同步签约状态" action-icon="refresh" :loading="syncing" @action="sync">
      <MEmpty v-if="!list.length" description="暂无商户号，点击上方按钮发起签约" />

      <MCard v-for="m in list" :key="m.id">
        <template #header>
          <div class="mc-head">
            <p class="mc-head__name">{{ m.merchantName }}</p>
            <p class="mc-head__no">商户号 {{ m.merchantNo ?? '签约成功后生成' }}</p>
          </div>
          <MTag :color="SIGN_STATUS[m.status].color">{{ SIGN_STATUS[m.status].text }}</MTag>
        </template>

        <MFieldGrid class="mc-grid">
          <MField label="是否收款账户" :value="m.isReceiving ? '是' : '否'" />
          <MField label="何时到账" :value="m.settle" />
          <!-- 银行账号较长，独占一行 -->
          <MField label="银行账号" :value="m.bankAccount" class="mc-grid__full" />
        </MFieldGrid>

        <MNoticeBar v-if="m.status === 'failed'" type="danger" wrap round :text="`失败原因：${m.failReason}`" />

        <p class="mc-meta">创建时间 {{ m.createdAt }}</p>

        <template v-if="m.status === 'success' && !m.isReceiving" #actions>
          <van-button plain type="primary" size="small" @click="makeReceiving(m)">设为收款账号</van-button>
        </template>
      </MCard>
    </MSection>

  </MPage>
</template>

<style scoped>
.mc-grid__full {
  grid-column: 1 / -1;
}
.mc-head {
  min-width: 0;
}

.mc-head__name {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
}

.mc-head__no {
  margin-top: 2px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.mc-grid :deep(.m-field__value) {
  font-weight: var(--m-weight-medium);
}


.mc-meta {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
  word-break: break-all;
}
</style>
