<script setup lang="ts">
/**
 * 分销商现金退款 · 退款录入（原型：分销商现金退款-APP 屏 2，字段按原型、样式按组件库）
 * 商家信息卡（名称 + 销售组织 tag / 「商家编码 xx · 按钱包与物料组逐条录入退款金额」）
 * → 待退款明细（钱包 tag + 物料组名称 / 「物料组 编码 · 剩余 ¥x」｜右侧退款金额输入，默认=剩余、可改）
 * → 超 180 天订单凭证（MUploader）
 * → 底部白底：协议（默认勾选）→「共 N 条 · 合计退款金额」→ 取消 / 提交。返利钱包不退。
 */
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { UploaderFileListItem } from 'vant';
import { MAmount, MAmountInput, MCard, MEmpty, MFooterBar, MPage, MSection, MTag, MUploader } from '@/components/msc';
import { toast } from '@/utils/feedback';
import { store } from '@/data/store';
import { createRefund, type RefundItem } from '@/data/services';

const route = useRoute();
const router = useRouter();
const merchant = computed(() => store.merchantAccounts.find((m) => m.id === route.params.merchantId));
// 返利不退
const buckets = computed(() => merchant.value?.buckets.filter((b) => b.wallet !== 'rebate') ?? []);
const WALLET_TAG: Record<string, { text: string; color: 'primary' | 'purple' | 'info' }> = {
  prepay: { text: '预付款钱包', color: 'primary' },
  card: { text: '充值卡钱包', color: 'purple' },
  cash: { text: '现金钱包', color: 'info' },
};
const money = (n: number) => `¥${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// 退款金额默认 = 剩余金额；over180（demo：充值卡钱包默认超 180 天，走凭证分支）
const amounts = reactive<Record<string, string>>({});
const over180 = reactive<Record<string, boolean>>({});
buckets.value.forEach((b) => {
  amounts[b.id] = b.balance.toFixed(2);
  over180[b.id] = b.wallet === 'card';
});
const needVoucher = computed(() => buckets.value.some((b) => over180[b.id] && Number(amounts[b.id]) > 0));
const files = ref<UploaderFileListItem[]>([]);
const agree = ref(true);

const errorOf = (id: string, max: number) => {
  if (amounts[id] === '') return '';
  const n = Number(amounts[id]);
  if (Number.isNaN(n) || n < 0) return '金额不能为负';
  if (n > max) return `不能超过剩余 ${money(max)}`;
  return '';
};
const filled = computed(() => buckets.value.filter((b) => Number(amounts[b.id]) > 0));
const total = computed(() => buckets.value.reduce((s, b) => s + (Number(amounts[b.id]) || 0), 0));
const hasError = computed(() => buckets.value.some((b) => errorOf(b.id, b.balance)));

const submit = () => {
  if (!merchant.value) return;
  if (hasError.value) return toast('请检查退款金额');
  if (total.value <= 0) return toast('请至少填写一笔退款金额');
  if (needVoucher.value && !files.value.length) return toast('存在超 180 天订单，须上传凭证');
  if (!agree.value) return toast('请先勾选协议');
  const items: RefundItem[] = buckets.value.map((b) => ({ bucketId: b.id, amount: Number(amounts[b.id]) || 0, over180: over180[b.id] }));
  const { refunded, pending } = createRefund(merchant.value.id, items, files.value[0]?.file?.name);
  if (pending) toast.success(`已提交，${pending} 笔待运营商确认`);
  else toast.success(`${refunded} 笔已退款`);
  router.replace('/ledger?type=refund');
};
</script>

<template>
  <MPage title="退款录入">
    <template v-if="merchant">
      <MCard>
        <template #header>
          <div class="rf-who">
            <p class="rf-who__name">{{ merchant.name }}</p>
            <p class="rf-who__sub">商家编码 {{ merchant.code }} · 按钱包与物料组逐条录入退款金额</p>
          </div>
          <MTag color="default">{{ merchant.salesOrg }}</MTag>
        </template>
      </MCard>

      <MSection title="待退款明细">
        <template #extra>剩余金额以账户实时余额为准</template>
        <MEmpty v-if="!buckets.length" description="该商家没有可退款余额" />
        <MCard v-for="b in buckets" :key="b.id">
          <template #header>
            <div class="rf-item">
              <p class="rf-item__l1">
                <MTag :color="WALLET_TAG[b.wallet]?.color ?? 'info'">{{ WALLET_TAG[b.wallet]?.text ?? b.wallet }}</MTag>
                <span class="rf-item__name">{{ b.scope }}</span>
              </p>
              <p class="rf-item__l2">物料组 {{ b.materialCode ?? '—' }} · 剩余 {{ money(b.balance) }}</p>
            </div>
          </template>
          <MAmountInput v-model="amounts[b.id]" label="退款金额" placeholder="请输入退款金额" :error="errorOf(b.id, b.balance)" />
        </MCard>
      </MSection>

      <MSection title="超 180 天订单凭证">
        <template #extra>仅图片格式</template>
        <MCard>
          <MUploader v-model="files" label="添加图片" note="注：订单超过 180 天须上传凭证，仅支持图片格式（JPG / PNG / BMP）· 10MB 以内" />
        </MCard>
      </MSection>

    </template>
    <MEmpty v-else description="未找到该商家" />

    <template v-if="merchant" #footer>
      <div class="rf-footer">
        <div class="rf-agree">
          <van-checkbox v-model="agree" icon-size="16">
            <span class="rf-agree__text">我已阅读并同意<a class="rf-agree__link">《分销商现金退款协议》</a></span>
          </van-checkbox>
        </div>
        <div class="rf-total">
          <span>共 {{ filled.length }} 条 · 合计退款金额</span>
          <MAmount :value="total" size="md" tone="danger" />
        </div>
        <MFooterBar>
          <van-button plain type="primary" @click="router.back()">取消</van-button>
          <van-button type="primary" @click="submit">提交</van-button>
        </MFooterBar>
      </div>
    </template>
  </MPage>
</template>

<style scoped>
.rf-who {
  min-width: 0;
}
.rf-who__name {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.rf-who__sub {
  margin-top: 4px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.rf-item {
  min-width: 0;
}
.rf-item__l1 {
  display: flex;
  align-items: center;
  gap: 8px;
}
.rf-item__name {
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.rf-item__l2 {
  margin-top: 4px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
.rf-agree {
  padding: 12px 16px 0;
}
.rf-agree__text {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-2);
}
.rf-agree__link {
  color: var(--m-primary);
}
.rf-footer {
  flex: none;
  background: var(--m-bg-card);
}
.rf-total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 8px 16px 0;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
