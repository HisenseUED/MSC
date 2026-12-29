<script setup lang="ts">
/**
 * 账务归属转移 · 录入（模板：录入页）
 * 转移信息（要转到的运营商，可多选，label 下提示）→ 每个所选运营商一个分组（标题=运营商名，同退款录入：钱包 tag + 物料组 / 剩余｜MAmountInput，默认=剩余）
 * → 凭证（图片，非必填）→ 底部白底：协议 → 合计 → 取消 / 提交。
 * PRD：除铺借额度外均可转移，按钱包维护维度转移。
 */
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { UploaderFileListItem } from 'vant';
import { MAmount, MAmountInput, MCard, MChipSheet, MEmpty, MFooterBar, MPage, MSection, MTag, MUploader } from '@/components/msc';
import { toast } from '@/utils/feedback';
import { otherOperators, store } from '@/data/store';
import { createTransfer, type TransferItem } from '@/data/services';

const route = useRoute();
const router = useRouter();
const merchant = computed(() => store.merchantAccounts.find((m) => m.id === route.params.merchantId));

// 要转到的运营商：可多选（PRD：APP 端选择的运营商支持多选）
const opNames = otherOperators.map((o) => o.text);
const toOperators = ref<string[]>([]);
const showOps = ref(false);
const buckets = computed(() => merchant.value?.buckets ?? []);
// 金额按「运营商 × 物料组」录入；新增的第一个运营商默认转全部剩余，之后新增的默认 0
const amounts = reactive<Record<string, Record<string, string>>>({});
watch(toOperators, (ops) => {
  Object.keys(amounts).forEach((k) => {
    if (!ops.includes(k)) delete amounts[k];
  });
  ops.forEach((op) => {
    if (amounts[op]) return;
    const isFirst = Object.keys(amounts).length === 0;
    amounts[op] = {};
    buckets.value.forEach((b) => {
      amounts[op][b.id] = isFirst ? b.balance.toFixed(2) : '0.00';
    });
  });
});
/** 某物料组在各运营商下的转移合计 */
const usedOf = (bucketId: string) => toOperators.value.reduce((s, op) => s + (Number(amounts[op]?.[bucketId]) || 0), 0);

/** 钱包标签（同退款录入）：预付款品牌色、返利橙、充值卡紫 */
const WALLET_TAG: Record<string, { text: string; color: 'primary' | 'warning' | 'purple' | 'info' }> = {
  prepay: { text: '预付款钱包', color: 'primary' },
  rebate: { text: '返利钱包', color: 'warning' },
  card: { text: '充值卡钱包', color: 'purple' },
  cash: { text: '现金钱包', color: 'info' },
};
const money = (n: number) => `¥${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const agree = ref(true);
const files = ref<UploaderFileListItem[]>([]);

const errorOf = (op: string, id: string, max: number) => {
  const v = amounts[op]?.[id] ?? '';
  if (v === '') return '';
  const n = Number(v);
  if (Number.isNaN(n) || n < 0) return '金额不能为负';
  if (usedOf(id) > max) return toOperators.value.length > 1 ? `各运营商合计不能超过剩余 ${money(max)}` : `不能超过剩余 ${money(max)}`;
  return '';
};

const total = computed(() => buckets.value.reduce((s, b) => s + usedOf(b.id), 0));
const filled = computed(() =>
  toOperators.value.reduce((n, op) => n + buckets.value.filter((b) => Number(amounts[op]?.[b.id]) > 0).length, 0),
);
const hasError = computed(() => toOperators.value.some((op) => buckets.value.some((b) => errorOf(op, b.id, b.balance))));

const submit = () => {
  if (!merchant.value) return;
  if (!toOperators.value.length) return toast('请选择要转到的运营商');
  if (hasError.value) return toast('请检查转移金额');
  if (total.value <= 0) return toast('请至少填写一笔转移金额');
  if (!agree.value) return toast('请先勾选协议');
  let n = 0;
  toOperators.value.forEach((op) => {
    const items: TransferItem[] = buckets.value.map((b) => ({ bucketId: b.id, amount: Number(amounts[op][b.id]) || 0 }));
    n += createTransfer(merchant.value!.id, op, items);
  });
  toast.success(`已提交 ${n} 笔转移`);
  router.replace('/ledger?type=transfer');
};
</script>

<template>
  <MPage title="账务归属转移">
    <template v-if="merchant">
      <MSection title="转移信息">
        <van-cell-group inset class="tf-group">
          <van-field :model-value="merchant.name" label="商家名称" readonly />
          <van-field :model-value="merchant.code" label="商家编码" readonly />
          <van-field
            :model-value="toOperators.join('、')"
            placeholder="请选择（可多选）"
            required
            readonly
            is-link
            @click="showOps = true"
          >
            <template #label>
              <span>要转到的运营商</span>
              <span class="tf-tip">按钱包与物料组逐条录入转移金额</span>
            </template>
          </van-field>
        </van-cell-group>
      </MSection>

      <p v-if="!toOperators.length" class="tf-empty">选择要转到的运营商后，按运营商逐条录入转移金额</p>
      <MSection v-for="op in toOperators" :key="op" :title="op">
        <template #extra>剩余金额以账户实时余额为准</template>
        <MCard v-for="b in buckets" :key="b.id">
          <template #header>
            <div class="tf-item">
              <p class="tf-item__l1">
                <MTag :color="WALLET_TAG[b.wallet]?.color ?? 'info'">{{ WALLET_TAG[b.wallet]?.text ?? b.wallet }}</MTag>
                <span class="tf-item__name">{{ b.scope }}</span>
              </p>
              <p class="tf-item__l2">物料组 {{ b.materialCode ?? '—' }} · 剩余 {{ money(b.balance) }}</p>
            </div>
          </template>
          <MAmountInput v-model="amounts[op][b.id]" label="转移金额" placeholder="请输入转移金额" :error="errorOf(op, b.id, b.balance)" />
        </MCard>
      </MSection>

      <MSection title="上传凭证">
        <template #extra>仅图片格式</template>
        <MCard>
          <MUploader v-model="files" label="添加图片" note="注：仅支持图片（JPG / PNG / BMP，最多 3 张），单张不超过 10MB" />
        </MCard>
      </MSection>

    </template>
    <MEmpty v-else description="未找到该商家" />

    <MChipSheet v-model:show="showOps" v-model="toOperators" title="选择要转到的运营商" :options="opNames" :cols="1" />

    <template v-if="merchant" #footer>
      <div class="tf-footer">
        <div class="tf-agree">
          <van-checkbox v-model="agree" icon-size="16">
            <span class="tf-agree__text">我已阅读并同意<a class="tf-agree__link">《账务归属转移协议》</a></span>
          </van-checkbox>
        </div>
        <div class="tf-total">
          <span>共 {{ filled }} 条 · 合计转移金额</span>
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
.tf-group {
  margin: 0;
  border-radius: var(--m-radius-card);
}

.tf-tip {
  display: block;
  margin-top: 2px;
  font-weight: 400;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.tf-empty {
  padding: 24px 12px;
  border-radius: var(--m-radius-card);
  background: var(--m-bg-card);
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
  text-align: center;
}

.tf-item {
  min-width: 0;
}

.tf-item__l1 {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tf-item__name {
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}

.tf-item__l2 {
  margin-top: 4px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}

.tf-agree {
  padding: 12px 16px 0;
}

.tf-agree__text {
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-2);
}

.tf-agree__link {
  color: var(--m-primary);
}

.tf-footer {
  flex: none;
  background: var(--m-bg-card);
}

.tf-total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 8px 16px 0;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
}
</style>
