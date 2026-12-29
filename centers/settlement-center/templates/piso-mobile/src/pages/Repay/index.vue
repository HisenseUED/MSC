<script setup lang="ts">
/**
 * 铺借额度还款（原型：分销商铺借额度还款-APP 屏 1，一页完成）
 * 汇总 → 授信额度明细（可勾选、改本次还款金额）→ 支付方式（线上 / 线下）→ 还款凭证（仅线下）→ 合计 + 取消 / 提交还款。
 * 规则：默认全选、默认未还全额；单条金额 0 < x ≤ 未还金额；线下须上传凭证（仅 JPG / PNG / BMP，≤10MB）。
 */
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { UploaderFileListItem } from 'vant';
import { toast } from '@/utils/feedback';
import { MAmount, MAmountInput, MCard, MEmpty, MFooterBar, MPage, MSection, MTag, MUploader } from '@/components/msc';
import { store } from '@/data/store';
import { createRepayOrder, creditState, creditsOfAccount } from '@/data/services';
const route = useRoute();
const router = useRouter();
const accountId = String(route.params.accountId);
const account = computed(() => store.accounts.find((a) => a.id === accountId));
const list = computed(() => creditsOfAccount(accountId).filter((c) => c.used > 0));
const owingTotal = computed(() => list.value.reduce((s, c) => s + c.used, 0));
const form = reactive<Record<string, { checked: boolean; amount: string }>>({});
list.value.forEach((c) => {
  form[c.id] = { checked: true, amount: c.used.toFixed(2) };
});
const errorOf = (id: string, max: number) => {
  const f = form[id];
  if (!f?.checked) return '';
  const n = Number(f.amount);
  if (!f.amount || Number.isNaN(n) || n <= 0) return '请输入大于 0 的金额';
  if (n > max) return `不能超过未还金额 ¥${max.toLocaleString()}`;
  return '';
};
const selected = computed(() => list.value.filter((c) => form[c.id]?.checked));
const total = computed(() => selected.value.reduce((s, c) => s + (Number(form[c.id].amount) || 0), 0));
const hasError = computed(() => selected.value.some((c) => errorOf(c.id, c.used)));

// 支付方式 + 还款凭证
const method = ref<'online' | 'offline'>('online');
const files = ref<UploaderFileListItem[]>([]);

const submit = () => {
  if (!selected.value.length) return toast('请至少勾选一条授信');
  if (hasError.value) return toast('请检查还款金额');
  if (method.value === 'offline' && !files.value.length) return toast('线下支付须上传还款凭证');
  const items = selected.value.map((c) => ({ creditId: c.id, amount: Number(form[c.id].amount) }));
  const order = createRepayOrder(accountId, items, method.value, files.value[0]?.file?.name);
  if (method.value === 'online') router.push(`/cashier/${order.id}`);
  else router.replace(`/repay-result/${order.id}`);
};
</script>
<template>
  <MPage title="铺借额度还款">
    <template v-if="account && list.length">
      <!-- 原型顶部汇总横幅：左「铺借未还总额 + 金额」、右「已选 N / M 条」胶囊，下方说明 -->
      <div class="rp-banner">
        <div class="rp-banner__row">
          <div>
            <p class="rp-banner__name">铺借未还总额</p>
            <p class="rp-banner__amt">¥{{ owingTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</p>
          </div>
          <span class="rp-banner__tag">已选 {{ selected.length }} / {{ list.length }} 条</span>
        </div>
        <p class="rp-banner__note">勾选铺借后可修改每条还款金额，最高不超过该条未还金额</p>
      </div>

      <MSection title="授信额度明细">
        <template #extra>默认未还全额，可修改</template>
        <MCard v-for="(c, i) in list" :key="c.id" :class="{ 'credit--checked': form[c.id].checked }">
          <template #header>
            <van-checkbox v-model="form[c.id].checked" class="credit__check" :name="c.id">
              <span class="credit__title">铺借{{ i + 1 }} · {{ c.productLines.join(' + ') }}</span>
              <span class="credit__no">授信编号 {{ c.creditNo }}</span>
            </van-checkbox>
            <MTag :color="creditState(c).color">{{ creditState(c).text }}</MTag>
          </template>
          <!-- 未还金额：与下方「本次还款」同一行式排版（左 label 右金额），不再用灰底键值块 -->
          <div class="credit__owe">
            <span class="credit__owe-label">未还金额</span>
            <MAmount :value="c.used" size="md" tone="danger" />
          </div>
          <MAmountInput
            v-model="form[c.id].amount"
            class="credit__input"
            label="本次还款"
            placeholder="请输入还款金额"
            :error="errorOf(c.id, c.used)"
            @focus="form[c.id].checked = true"
          />
        </MCard>
      </MSection>

      <MSection title="支付方式">
        <template #extra>线下支付须上传还款凭证</template>
        <van-radio-group v-model="method">
          <van-cell-group inset class="pay-methods">
            <van-cell clickable @click="method = 'online'">
              <template #title>
                <p class="pm__name">线上支付</p>
                <p class="pm__desc">平台在线支付实时扣款，还款即时到账、自动核销</p>
              </template>
              <template #right-icon><van-radio name="online" /></template>
            </van-cell>
            <van-cell clickable @click="method = 'offline'">
              <template #title>
                <p class="pm__name">线下支付</p>
                <p class="pm__desc">银行转账 / 支票等线下方式，须上传还款凭证，运营商核对到账后核销</p>
              </template>
              <template #right-icon><van-radio name="offline" /></template>
            </van-cell>
          </van-cell-group>
        </van-radio-group>
      </MSection>

      <MSection v-if="method === 'offline'" title="还款凭证">
        <template #extra>仅图片格式</template>
        <MCard>
          <MUploader v-model="files" label="添加图片" note="注：上传银行回单 / 汇款凭证等，仅支持图片（JPG / PNG / BMP，最多 3 张），单张不超过 10MB" />
        </MCard>
      </MSection>
    </template>
    <MEmpty v-else-if="account" description="当前没有需要还款的铺借" />
    <MEmpty v-else description="未找到该运营商账户" />

    <template v-if="list.length" #footer>
      <div class="rp-footer">
        <div class="rp-total">
          <span>已选 {{ selected.length }} 条 · 本次还款合计</span>
          <MAmount :value="total" size="md" tone="danger" />
        </div>
        <MFooterBar>
          <van-button plain type="primary" @click="router.back()">取消</van-button>
          <van-button type="primary" :disabled="!selected.length || hasError" @click="submit">提交还款</van-button>
        </MFooterBar>
      </div>
    </template>
  </MPage>
</template>
<style scoped>
.rp-banner {
  padding: 12px 14px;
  border-radius: 12px;
  background: linear-gradient(120deg, var(--m-primary), #0bc5b0);
  color: #fff;
}
.rp-banner__row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
}
.rp-banner__name {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  opacity: 0.9;
}
.rp-banner__amt {
  margin-top: 2px;
  font-size: 22px;
  line-height: 32px;
  font-weight: var(--m-weight-medium);
  font-variant-numeric: tabular-nums;
}
.rp-banner__tag {
  flex: none;
  margin-bottom: 4px;
  padding: 3px 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.22);
  font-size: 11px;
  line-height: 16px;
}
.rp-banner__note {
  margin-top: 8px;
  font-size: 11px;
  line-height: 16px;
  opacity: 0.85;
}
.credit--checked {
  box-shadow: inset 0 0 0 1px var(--m-primary);
}
.credit__check {
  align-items: flex-start;
  min-width: 0;
}
.credit__check :deep(.van-checkbox__icon) {
  margin-top: 1px;
}
.credit__check :deep(.van-checkbox__label) {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.credit__title {
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.credit__no {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.credit__owe {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
/* 本页：未还金额与本次还款紧挨（间距 8 = 卡片内 gap 12 − 4），去掉两者之间的分割线 */
.credit__input.m-amount-input {
  margin-top: -4px;
  padding-top: 0;
  border-top: 0;
}
.credit__owe-label {
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.pay-methods {
  margin: 0;
  border-radius: var(--m-radius-card);
}
.pm__name {
  font-weight: var(--m-weight-medium);
}
.pm__desc {
  margin-top: 2px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.rp-footer {
  flex: none;
  background: var(--m-bg-card);
}
.rp-total {
  display: flex;
  flex: none;
  align-items: baseline;
  justify-content: space-between;
  padding: 8px 16px 0;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
