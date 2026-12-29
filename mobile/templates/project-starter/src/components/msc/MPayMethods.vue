<script setup lang="ts">
/**
 * 在线支付方式列表 · Figma 2537:11012
 * 行间距 20，图标 28 + 文字 gap 8，右侧 18 单选图标；整行可点（触控区 ≥ 44）。
 */
import wechat from '@/assets/icons/pay-wechat.svg';
import alipay from '@/assets/icons/pay-alipay.svg';
import unionBg from '@/assets/icons/pay-unionquick-bg.svg';
import unionFg from '@/assets/icons/pay-unionquick-fg.svg';
import qrcode from '@/assets/icons/pay-qrcode.svg';
import radioOn from '@/assets/icons/radio-checked.svg';
import radioOff from '@/assets/icons/radio-unchecked.svg';
import type { PayChannel } from './types';

const methods: { key: PayChannel; name: string; hint?: string }[] = [
  { key: 'wechat', name: '微信支付' },
  { key: 'alipay', name: '支付宝支付' },
  { key: 'unionquick', name: '云闪付' },
  { key: 'qrcode', name: '二维码支付', hint: '需要另一部手机扫码' },
];

const model = defineModel<PayChannel>({ default: 'wechat' });
</script>

<template>
  <div class="m-pay" role="radiogroup" aria-label="在线支付方式">
    <button
      v-for="m in methods"
      :key="m.key"
      type="button"
      role="radio"
      :aria-checked="model === m.key"
      class="m-pay__item"
      @click="model = m.key"
    >
      <span class="m-pay__icon">
        <img v-if="m.key === 'wechat'" :src="wechat" alt="" class="m-pay__img m-pay__img--26" />
        <img v-else-if="m.key === 'alipay'" :src="alipay" alt="" class="m-pay__img m-pay__img--22" />
        <template v-else-if="m.key === 'unionquick'">
          <img :src="unionBg" alt="" class="m-pay__img m-pay__img--26" />
          <img :src="unionFg" alt="" class="m-pay__img m-pay__img--22" />
        </template>
        <img v-else :src="qrcode" alt="" class="m-pay__img m-pay__img--28" />
      </span>
      <span class="m-pay__name">{{ m.name }}</span>
      <span v-if="m.hint" class="m-pay__hint">{{ m.hint }}</span>
      <img :src="model === m.key ? radioOn : radioOff" alt="" class="m-pay__radio" />
    </button>
  </div>
</template>

<style scoped>
.m-pay {
  display: flex;
  flex-direction: column;
  padding: 0 12px;
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}

.m-pay__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 48px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.m-pay__icon {
  position: relative;
  flex: none;
  width: 28px;
  height: 28px;
}

.m-pay__img {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.m-pay__img--22 { width: 22px; height: 22px; }
.m-pay__img--26 { width: 26px; height: 26px; }
.m-pay__img--28 { width: 28px; height: 28px; }

.m-pay__name {
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}

.m-pay__hint {
  font-size: var(--m-font-12);
  line-height: 16px;
  color: var(--m-text-3);
}

.m-pay__radio {
  width: 18px;
  height: 18px;
  margin-left: auto;
}
</style>
