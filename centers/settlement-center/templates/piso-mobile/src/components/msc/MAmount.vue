<script setup lang="ts">
/**
 * 金额 · Figma 金额文本（2537:10983 / 2537:10959 / 2537:11008）
 * 规则：千分位；符号与小数缩小显示。
 * 颜色规范（PISO 2026-11）：
 *   - 只有表示价格的数字用红色；不用绿色 / 品牌色表示金额
 *   - 无符号价格 → 红色
 *   - 带「+」的价格 → 红色
 *   - 带「-」的价格 → 黑色
 *   - 例外：tone="muted" 灰色，仅用于禁用钱包
 * 档位：
 *   sm  14/14/14   列表内普通金额（不拆分字号）
 *   md  12/18/12   行内金额（Figma 支付方式行）
 *   lg  14/20/14   合计金额（Figma 支付金额）
 *   xl  22/32/22   页头汇总金额（Figma 在线支付）
 */
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    value: number;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    /** auto：按符号上色（无符号 / + 红，- 黑）；danger 同 auto（兼容旧写法）；muted 灰（禁用钱包） */
    tone?: 'auto' | 'danger' | 'muted';
    /** 正数是否显示「+」（流水场景） */
    showPlus?: boolean;
    symbol?: string;
  }>(),
  { size: 'md', tone: 'auto', showPlus: false, symbol: '¥' },
);

const parts = computed(() => {
  const abs = Math.abs(props.value);
  const [int, dec] = abs.toFixed(2).split('.');
  const intText = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let sign = '';
  if (props.value < 0) sign = '-';
  else if (props.showPlus && props.value > 0) sign = '+';
  return { sign, int: intText, dec: `.${dec}` };
});

const toneClass = computed(() => {
  if (props.tone === 'muted') return 'm-amount--muted';
  return parts.value.sign === '-' ? 'm-amount--default' : 'm-amount--danger';
});

const ariaLabel = computed(() => `${parts.value.sign === '-' ? '负' : ''}${props.symbol}${parts.value.int}${parts.value.dec}`);
</script>

<template>
  <span class="m-amount m-num" :class="[`m-amount--${size}`, toneClass]" :aria-label="ariaLabel">
    <span class="m-amount__sym">{{ parts.sign }}{{ symbol }}</span><span class="m-amount__int">{{ parts.int }}</span><span class="m-amount__dec">{{ parts.dec }}</span>
  </span>
</template>

<style scoped>
.m-amount {
  display: inline-flex;
  align-items: baseline;
  font-weight: var(--m-weight-medium);
  white-space: nowrap;
}

.m-amount--default { color: var(--m-text-1); }
.m-amount--danger { color: var(--m-danger); }
.m-amount--muted { color: var(--m-text-3); font-weight: var(--m-weight-regular); }

.m-amount--sm .m-amount__sym,
.m-amount--sm .m-amount__int,
.m-amount--sm .m-amount__dec { font-size: 14px; line-height: 20px; }

.m-amount--md .m-amount__sym,
.m-amount--md .m-amount__dec { font-size: 12px; line-height: 18px; }
.m-amount--md .m-amount__int { font-size: 18px; line-height: 26px; }

.m-amount--lg .m-amount__sym,
.m-amount--lg .m-amount__dec { font-size: 14px; line-height: 20px; }
.m-amount--lg .m-amount__int { font-size: 20px; line-height: 28px; }

.m-amount--xl .m-amount__sym,
.m-amount--xl .m-amount__dec { font-size: 22px; line-height: 44px; }
.m-amount--xl .m-amount__int { font-size: 32px; line-height: 44px; }
</style>
