<!-- check-tokens: ignore-file（场景专用配色的认购弹窗效果图，见 scripts/check-tokens.mjs） -->
<script setup lang="ts">
/**
 * 新品认购弹窗效果预览（活动版：红色系吊牌异形卡片 + 挂绳）
 * 按《认购弹窗/index.html》原样移植：结构、尺寸（宽 303）、配色、字号均不改；
 * 不做轮播，只展示当前这组新品；字段为空时显示「--」。
 * 场景专用配色，不走 Pangea token（文件首行的 check-tokens 豁免标记）。
 */
import { computed } from 'vue';
import { Message } from '@arco-design/web-vue';
import rope from '@/assets/approval/sub-rope.svg';
import quote from '@/assets/approval/sub-quote.svg';
const props = defineProps<{
  model?: string;
  price?: number;
  retail?: number;
  img?: string;
  start?: string;
  end?: string;
}>();
const EMPTY = '--';
const period = computed(() => (props.start && props.end ? `${props.start} ~ ${props.end}` : EMPTY));
const priceParts = computed(() => {
  if (!props.price) return null;
  const [i, d] = Number(props.price).toFixed(2).split('.');
  return { i, d };
});
const retailText = computed(() => (props.retail ? `¥${Number(props.retail).toFixed(2)}` : EMPTY));
</script>
<template>
  <section class="sub-dialog" aria-label="认购弹窗预览">
    <span class="sub-dialog__hole" aria-hidden="true"></span>
    <img class="sub-dialog__rope" :src="rope" alt="" aria-hidden="true" />
    <div class="sub-dialog__frame">
      <header class="sub-dialog__head">
        <img class="sub-dialog__quote" :src="quote" alt="" aria-hidden="true" />
        <h2 class="sub-dialog__title">新品上市<em>认购</em></h2>
        <p class="sub-dialog__period">有效期 <b>{{ period }}</b></p>
      </header>
      <div class="sub-carousel">
        <div class="sub-slide">
          <span class="sub-slide__img">
            <img v-if="img" :src="img" alt="" />
            <span v-else class="sub-slide__empty">{{ EMPTY }}</span>
          </span>
          <span class="sub-slide__model">{{ model || EMPTY }}</span>
          <span class="sub-slide__price">
            <i class="sub-label">认购价</i>
            <span class="zone-price">
              <template v-if="priceParts"><small>¥</small><b>{{ priceParts.i }}</b><small>.{{ priceParts.d }}</small></template>
              <b v-else>{{ EMPTY }}</b>
            </span>
            <s class="sub-retail" :class="{ 'is-empty': !retail }">{{ retailText }}</s>
          </span>
        </div>
      </div>
      <footer class="sub-dialog__foot">
        <button type="button" class="sub-dialog__go" @click="Message.info('跳转采购「专区 › 样机」列表（Demo）')">去认购</button>
      </footer>
    </div>
  </section>
</template>
<style scoped>
/* 原稿用到的 Token（信天翁移动端公共 Token + 认购弹窗专用），作用域收在组件根上 */
.sub-dialog {
  --scene-white: #ffffff;
  --scene-red: #ff3333;
  --text-1: #1d2129;
  --text-3: #86909c;
  --text-white: #ffffff;
  --danger-6: #f83a3a;
  --shadow-3: 0 1px 10px 0 #0000000d, 0 4px 5px 0 #00000014, 0 2px 4px -1px #0000001f;
  --radius-card: 12px;
  --radius-dialog: 16px;
  --radius-metric-group: 8px;
  --radius-home-role: 4px;
  --radius-submit: 22px;
  --layout-dialog-width: 303px;
  --layout-search-height: 44px;
  --layout-tag-height: 18px;
  --layout-sub-price-int: 26px;
  --layout-sub-price-int-lh: 34px;
  --layout-sub-label-offset: 8px;
  --sub-hole-x: 37px;
  --sub-hole-y: 37px;
  --sub-hole-r: 8px;
  --layout-sub-border: 2px;
  --layout-sub-corner: 54px;
  --layout-sub-rope: 40px;
  --layout-sub-rope-top: -1px;
  --layout-sub-rope-right: 0px;
  --layout-sub-slide-image: 150px;
  --sub-card-bg: linear-gradient(180deg, #ffe9e6 0%, #fff7f5 38%, var(--scene-white) 100%);
  --sub-frame-border: linear-gradient(180deg, rgba(255, 51, 51, 0.24) 0%, rgba(255, 51, 51, 0.02) 100%);
  --sub-accent-line: linear-gradient(90deg, rgba(255, 51, 51, 0) 0%, rgba(255, 51, 51, 0.28) 100%);
  --sub-go-bg: linear-gradient(90deg, #ff7a5c 0%, var(--scene-red) 55%, #e8202f 100%);
  --sub-go-shadow: 0 6px 16px rgba(255, 51, 51, 0.32);

  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  width: var(--layout-dialog-width);
  padding: 8px;
  background: transparent;
  border-radius: var(--radius-dialog);
  border-top-right-radius: var(--layout-sub-corner);
  box-shadow: var(--shadow-3);
  font-family: 'PingFang SC', sans-serif;
}
.sub-dialog *,
.sub-dialog *::before,
.sub-dialog *::after {
  box-sizing: border-box;
}
.sub-dialog::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  content: '';
  background: var(--sub-card-bg);
  border-radius: inherit;
  box-shadow: inset 0 0 0 var(--layout-sub-border) var(--scene-white);
  -webkit-mask: radial-gradient(circle at calc(100% - var(--sub-hole-x)) var(--sub-hole-y), transparent var(--sub-hole-r), #000 calc(var(--sub-hole-r) + 0.5px));
  mask: radial-gradient(circle at calc(100% - var(--sub-hole-x)) var(--sub-hole-y), transparent var(--sub-hole-r), #000 calc(var(--sub-hole-r) + 0.5px));
}
.sub-dialog h2,
.sub-dialog p {
  margin: 0;
  padding: 0;
}
.sub-dialog button {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.sub-dialog__hole {
  position: absolute;
  z-index: 4;
  top: calc(var(--sub-hole-y) - var(--sub-hole-r) - var(--layout-sub-border));
  right: calc(var(--sub-hole-x) - var(--sub-hole-r) - var(--layout-sub-border));
  width: calc((var(--sub-hole-r) + var(--layout-sub-border)) * 2);
  height: calc((var(--sub-hole-r) + var(--layout-sub-border)) * 2);
  border: var(--layout-sub-border) solid var(--scene-white);
  border-radius: 50%;
  pointer-events: none;
}
.sub-dialog__rope {
  position: absolute;
  z-index: 5;
  top: var(--layout-sub-rope-top);
  right: var(--layout-sub-rope-right);
  width: var(--layout-sub-rope);
  height: auto;
  pointer-events: none;
}
.sub-dialog__frame {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 20px 16px calc(16px - 8px - 1px);
  border: 1px solid transparent;
  border-radius: var(--radius-card);
  border-top-right-radius: calc(var(--layout-sub-corner) - 8px);
}
.sub-dialog__frame::before {
  position: absolute;
  inset: -1px;
  z-index: 0;
  padding: 1px;
  content: '';
  background: var(--sub-frame-border);
  border-radius: inherit;
  pointer-events: none;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.sub-dialog__head {
  position: relative;
  padding: calc(32px - 8px - 1px - 20px) 24px 0;
  text-align: center;
}
.sub-dialog__quote {
  position: absolute;
  z-index: 0;
  top: -9px;
  left: 38px;
  width: 34px;
  height: 24px;
  pointer-events: none;
}
.sub-dialog__title {
  position: relative;
  z-index: 1;
  color: var(--text-1);
  font-size: 22px;
  line-height: 30px;
  font-weight: 900;
  white-space: nowrap;
  text-align: center;
}
.sub-dialog__title em {
  position: relative;
  z-index: 0;
  display: inline-block;
  color: var(--scene-red);
  font-style: normal;
}
.sub-dialog__title em::after {
  position: absolute;
  right: -4px;
  bottom: 1px;
  left: 30%;
  z-index: -1;
  height: 8px;
  content: '';
  background: var(--sub-accent-line);
  border-radius: 4px;
}
.sub-dialog .sub-dialog__period {
  margin-top: 4px;
  color: var(--text-3);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  text-align: center;
}
.sub-dialog__period b {
  color: var(--scene-red);
  font-weight: 400;
}
.sub-carousel {
  position: relative;
  margin-top: 16px;
}
.sub-slide {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px;
  text-align: center;
  background: var(--scene-white);
  border-radius: var(--radius-card);
}
.sub-slide__img {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: var(--layout-sub-slide-image);
  border-radius: var(--radius-metric-group);
  overflow: hidden;
  background: transparent;
}
.sub-slide__img img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}
.sub-slide__empty {
  color: var(--text-3);
  font-size: 14px;
}
.sub-slide__model {
  max-width: 100%;
  margin-top: 4px;
  overflow: hidden;
  color: var(--text-1);
  font-size: 16px;
  line-height: 22px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sub-slide__price {
  display: flex;
  align-items: baseline;
  gap: 4px;
  white-space: nowrap;
}
.zone-price {
  color: var(--scene-red);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.zone-price small {
  font-size: 18px;
  line-height: 26px;
}
.zone-price b {
  font-size: var(--layout-sub-price-int);
  line-height: var(--layout-sub-price-int-lh);
  font-weight: 500;
}
.sub-label {
  flex: 0 0 auto;
  align-self: flex-end;
  display: inline-flex;
  align-items: center;
  height: var(--layout-tag-height);
  margin-bottom: var(--layout-sub-label-offset);
  padding: 2px 4px;
  border-radius: var(--radius-home-role);
  background: var(--danger-6);
  color: var(--text-white);
  font-size: 10px;
  line-height: 14px;
  font-style: normal;
  font-weight: 500;
  white-space: nowrap;
}
.sub-retail {
  margin-left: 4px;
  color: var(--text-3);
  font-size: 12px;
  line-height: 18px;
}
.sub-retail.is-empty {
  text-decoration: none;
}
.sub-dialog__foot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}
.sub-dialog__later {
  color: var(--text-3);
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
}
.sub-dialog .sub-dialog__go {
  width: 100%;
  height: var(--layout-search-height);
  border-radius: var(--radius-submit);
  background: var(--sub-go-bg);
  color: var(--text-white);
  font-size: 16px;
  line-height: 22px;
  font-weight: 600;
  letter-spacing: 1px;
  box-shadow: var(--sub-go-shadow);
}
</style>
