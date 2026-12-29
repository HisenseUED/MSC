<script setup lang="ts">
/** 新品信息弹窗（只读）：左侧门店端弹窗预览，右侧信息列表；多组新品以页签切换 */
import { computed, ref } from 'vue';
import ProductPreviewCard from '@/components/ProductPreviewCard.vue';
import { slash } from '@/data/mock';
import type { ProductInfo, Task } from '@/data/types';
import { money } from '@/utils/export';

const visible = ref(false);
const task = ref<Task | null>(null);
const active = ref(0);

function open(t: Task) {
  task.value = t;
  active.value = 0;
  visible.value = true;
}
defineExpose({ open });

const products = computed<ProductInfo[]>(() => (task.value ? task.value.products : []));
const cur = computed(() => products.value[active.value] ?? products.value[0]);

function periodOf(p: ProductInfo) {
  const s = p.start ?? task.value?.start ?? '';
  const e = p.end ?? task.value?.end ?? '';
  return s || e ? `${slash(s)} 至 ${slash(e)}` : '—';
}
const rows = computed(() => {
  const p = cur.value;
  if (!p) return [];
  return [
    { k: '弹窗主题', v: p.theme || '—' },
    { k: '产品简介', v: p.intro || '—', strong: true },
    { k: '产品型号', v: p.model || '—' },
    { k: '产品系列', v: p.series || '—' },
    { k: '产品认购价', v: p.price ? money(p.price) : '—', price: true },
    { k: '建议零售价', v: p.retail ? money(p.retail) : '—', strong: true },
    { k: '有效期时间', v: periodOf(p), strong: true },
    { k: '发布频率', v: p.freq || '—' },
  ];
});
</script>

<template>
  <a-modal
    v-model:visible="visible"
    title="新品信息"
    title-align="start"
    :width="720"
    modal-class="pg-modal" align-center
    unmount-on-close
  >
    <a-tabs v-if="products.length > 1" v-model:active-key="active" size="small" class="pg-pi__tabs">
      <a-tab-pane v-for="(p, i) in products" :key="i" :title="`产品 ${i + 1}`" />
    </a-tabs>
    <div v-if="cur" class="pg-pi">
      <div class="pg-pi__left">
        <ProductPreviewCard
          compact
          :theme="cur.theme"
          :series="cur.series"
          :model="cur.model"
          :intro="cur.intro"
          :price="cur.price"
          :retail="cur.retail"
          :img="cur.img"
          :start="cur.start ?? task?.start"
          :end="cur.end ?? task?.end"
        />
      </div>
      <div class="pg-pi__right">
        <h4 class="pg-pi__h">新品信息</h4>
        <div v-for="r in rows" :key="r.k" class="pg-pi__row">
          <span class="pg-pi__k">{{ r.k }}</span>
          <span class="pg-pi__v" :class="{ 'is-strong': r.strong, 'is-price': r.price }">{{ r.v }}</span>
        </div>
      </div>
    </div>
    <template #footer>
      <div class="pg-pi__foot">
        <span class="pg-pi__tip">说明：门店端弹窗效果，仅供查看</span>
        <a-button type="primary" @click="visible = false">关闭</a-button>
      </div>
    </template>
  </a-modal>
</template>

<style scoped>
.pg-pi {
  display: flex;
  align-items: stretch;
  gap: 24px;
  margin-top: 0;
}
.pg-pi__left {
  display: flex;
  flex-direction: column;
  flex: none;
  width: 50%;
}
/* 预览卡吃掉除说明文字外的高度，使左侧与右侧信息区等高 */
.pg-pi__left :deep(.pg-pc) {
  flex: 1;
  height: auto;
  min-height: 0;
}
.pg-pi__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pg-pi__tip {
  font-size: 12px;
  color: var(--color-text-3);
}
.pg-pi__right {
  flex: 1;
  min-width: 0;
}
.pg-pi__h {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-1);
}
.pg-pi__row {
  display: flex;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--color-border-2);
  font-size: 14px;
}
.pg-pi__k {
  width: 84px;
  flex-shrink: 0;
  color: var(--color-text-3);
}
.pg-pi__v {
  flex: 1;
  min-width: 0;
  color: var(--color-text-1);
  word-break: break-all;
}
.pg-pi__v.is-strong {
  font-weight: 600;
}
.pg-pi__v.is-price {
  font-weight: 600;
  color: rgb(var(--red-6));
}
</style>
