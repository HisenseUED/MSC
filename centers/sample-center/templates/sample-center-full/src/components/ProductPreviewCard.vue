<script setup lang="ts">
/**
 * 门店端「新品认购」商品详情预览（只读）
 * 还原 Figma「代理商/商详_全部」（375 × 621）：
 *   顶部商品图区 375×375（主色 5% 浅底）→ 价格 / 建议零售价 / 有效期 / 标题 → 底部 ActionBar「去认购」+ Home Indicator
 * scale 用于在较窄容器里等比缩小展示。
 */
import { computed } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconImage } from '@arco-iconbox/vue-pangea-mobile';
import { slash } from '@/data/mock';

const props = withDefaults(
  defineProps<{
    theme?: string;
    series?: string;
    model?: string;
    intro?: string;
    price?: number;
    retail?: number;
    img?: string;
    start?: string;
    end?: string;
    scale?: number;
    /** 紧凑模式：去掉底部 ActionBar，商品图区高度自适应撑满容器（用于只读弹窗，与右侧信息等高） */
    compact?: boolean;
  }>(),
  { scale: 1, compact: false },
);

const W = 375;
const H = 621;
/** 设计稿中的场景红（非 Pangea 语义色）与 Home Indicator 黑 */
const RED = '#ff3333';
const BLACK = '#000000';

const priceParts = computed(() => {
  const v = Number(props.price || 0);
  const [int, dec] = v.toFixed(2).split('.');
  return { int, dec };
});
const retailText = computed(() => (props.retail ? `建议零售价￥${Number(props.retail).toFixed(2)}` : '建议零售价—'));
const validText = computed(() => (props.start || props.end ? `${slash(props.start || '')} 至 ${slash(props.end || '')}` : '—'));
const title = computed(() => {
  const m = props.model || props.series || '';
  return `新品首发${m ? `【${m}】` : ''}${props.intro || ''}`;
});
const imgStyle = computed(() => (props.img ? { backgroundImage: `url(${props.img})` } : undefined));
</script>

<template>
  <div class="pg-pc" :class="{ 'is-compact': compact }" :style="compact ? undefined : { width: W * scale + 'px', height: H * scale + 'px' }">
    <div class="pg-pc__page" :style="compact ? undefined : { transform: `scale(${scale})` }">
      <!-- 商品图区（标准 375×375；紧凑模式自适应高度） -->
      <div class="pg-pc__img" :style="imgStyle">
        <IconImage v-if="!img" class="pg-pc__ph" />
      </div>
      <!-- 价格与标题 -->
      <div class="pg-pc__info">
        <div class="pg-pc__top">
          <div class="pg-pc__price" :style="{ color: RED }">
            <span class="pg-pc__yen">¥</span><span class="pg-pc__int">{{ priceParts.int }}</span><span class="pg-pc__dec">.{{ priceParts.dec }}</span>
          </div>
          <div class="pg-pc__meta">
            <p>{{ retailText }}</p>
            <p class="pg-pc__valid"><span>有效期时间</span><span>{{ validText }}</span></p>
          </div>
        </div>
        <p class="pg-pc__title">{{ title }}</p>
      </div>
      <!-- 底部 ActionBar + Home Indicator（紧凑模式不渲染） -->
      <div v-if="!compact" class="pg-pc__bottom">
        <div class="pg-pc__bar">
          <button class="pg-pc__btn" type="button" @click="Message.info('跳转商品详情页下单（Demo）')">去认购</button>
        </div>
        <div class="pg-pc__home"><span :style="{ background: BLACK }" /></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pg-pc {
  position: relative;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-large);
  box-sizing: content-box;
}
.pg-pc__page {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  width: 375px;
  height: 621px;
  transform-origin: top left;
  font-family: 'PingFang SC', var(--font-family, sans-serif);
  background: var(--color-fill-1);
}
.pg-pc__img {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 375px;
  height: 375px;
  background-color: rgba(0, 170, 166, 0.05);
  background-position: center;
  background-size: cover;
}
.pg-pc__ph {
  font-size: 56px;
  color: rgb(var(--primary-6));
}
/* 紧凑模式：宽 375，高度跟随容器；商品图区吃掉剩余高度 */
.pg-pc.is-compact {
  width: 100%;
  height: 100%;
}
.pg-pc.is-compact .pg-pc__page {
  position: relative;
  width: 100%;
  height: 100%;
}
.pg-pc.is-compact .pg-pc__img {
  width: 100%;
  flex: 1;
  height: auto;
  min-height: 96px;
}
.pg-pc__info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: var(--color-bg-1);
}
.pg-pc__top {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pg-pc__price {
  /* 父级字号置 0，避免不同字号的行内文字撑高行盒（与设计稿 leading-0 做法一致） */
  display: flex;
  align-items: baseline;
  height: 32px;
  font-size: 0;
  font-weight: 600;
  white-space: nowrap;
}
.pg-pc__yen,
.pg-pc__dec {
  font-size: 18px;
  line-height: 32px;
}
.pg-pc__int {
  font-size: 26px;
  line-height: 32px;
}
.pg-pc__meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  line-height: 18px;
  color: var(--color-text-2);
}
.pg-pc__meta p {
  margin: 0;
}
.pg-pc__valid {
  display: flex;
  gap: 8px;
}
.pg-pc__valid span:first-child {
  flex: none;
  white-space: nowrap;
}
.pg-pc__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
  color: var(--color-text-1);
  word-break: break-word;
}
.pg-pc__bottom {
  margin-top: auto;
  background: var(--color-bg-1);
}
.pg-pc__bar {
  padding: 8px 12px;
}
.pg-pc__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 44px;
  padding: 11px 16px;
  border: none;
  border-radius: calc(var(--border-radius-large) * 2.75); /* 22px：设计稿按钮全圆角 */
  background: rgb(var(--primary-5));
  font-family: inherit;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  color: var(--color-white);
  cursor: pointer;
}
.pg-pc__home {
  position: relative;
  height: 34px;
}
.pg-pc__home span {
  position: absolute;
  bottom: 7px;
  left: 50%;
  width: 135px;
  height: 5px;
  border-radius: var(--border-radius-large);
  transform: translateX(-50%);
}
</style>
