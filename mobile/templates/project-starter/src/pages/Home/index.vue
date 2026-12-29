<script setup lang="ts">
/**
 * 起步示例页：展示骨架与公共组件的标准用法，新建工程后替换成业务页面。
 */
import { ref } from 'vue';
import { confirm, toast } from '@/utils/feedback';
import {
  MAmount, MCard, MField, MFieldGrid, MFooterBar, MLink, MPage, MPayMethods, MSection, MSelectField, MSummaryCard, MTag,
  type PayChannel,
} from '@/components/msc';

const channel = ref<PayChannel>('wechat');
const org = ref('');
const onSubmit = async () => {
  if (!org.value) return toast('请选择销售组织');
  if (!(await confirm({ title: '确认提交？', message: '提交后进入审核，不可修改。' }))) return;
  toast.success('提交成功');
};

const orgOptions = [
  { text: '股份郑州(2301)', value: '2301' },
  { text: '股份成都(2302)', value: '2302' },
];
</script>

<template>
  <MPage title="组件示例" :show-back="false">
    <template #right>
      <van-button size="mini" type="primary" plain @click="toast('操作')">操作</van-button>
    </template>

    <MSummaryCard label="钱包总余额" :value="173840.5">数据截至 2026-11-05 10:00</MSummaryCard>

    <MSection title="卡片列表">
      <template #extra>共 1 条</template>
      <MCard>
        <template #header>
          <div>
            <p class="title">青岛智达电器有限公司</p>
            <p class="sub">2164663 · 股份郑州(2301)</p>
          </div>
          <MTag color="success">启用</MTag>
        </template>
        <div class="tags">
          <MTag variant="outline">海信电视</MTag>
          <MTag variant="outline">订单最高可用100%</MTag>
        </div>
        <MFieldGrid>
          <MField label="余额"><MAmount :value="128640.5" size="sm" /></MField>
          <MField label="欠款"><MAmount :value="-8600" size="sm" /></MField>
        </MFieldGrid>
        <template #actions>
          <MLink>修改记录</MLink>
          <MLink>编辑</MLink>
        </template>
      </MCard>
    </MSection>

    <MSection title="表单">
      <van-cell-group inset class="group">
        <MSelectField v-model="org" label="销售组织" :options="orgOptions" required />
        <van-field label="金额（元）" type="number" placeholder="请输入" />
      </van-cell-group>
    </MSection>

    <MSection title="选择在线支付方式">
      <MPayMethods v-model="channel" />
    </MSection>

    <template #footer>
      <MFooterBar>
        <template #summary>
          <p class="sub">合计</p>
          <MAmount :value="2900" size="lg" tone="danger" />
        </template>
        <van-button type="primary" plain @click="toast.info('已保存草稿')">存草稿</van-button>
        <van-button type="primary" @click="onSubmit">提交</van-button>
      </MFooterBar>
    </template>
  </MPage>
</template>

<style scoped>
.title {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
}

.sub {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.group {
  margin: 0;
  border-radius: var(--m-radius-card);
}
</style>
