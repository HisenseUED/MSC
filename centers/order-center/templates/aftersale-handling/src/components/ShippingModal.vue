<script setup lang="ts">
import { computed } from 'vue';
import ShippingDetail from '@/components/ShippingDetail.vue';
import FieldGrid from '@/components/FieldGrid.vue';
import type { AfterSale } from '@/data/store';

const visible = defineModel<boolean>('visible', { default: false });
const props = defineProps<{ order: AfterSale | null }>();

const fields = computed(() => {
  const o = props.order;
  if (!o) return [];
  return [
    { label: '渠道', value: o.channel },
    { label: '渠道店铺', value: o.shop },
    { label: '平台订单号', value: o.orderNo },
    { label: '销售订单号', value: o.forward?.salesNo },
    { label: '数据更新时间', value: o.forward?.updated },
  ];
});
</script>

<template>
  <a-modal v-model:visible="visible" :width="1000" modal-class="pg-modal" title-align="start" align-center :footer="false" :body-style="{ maxHeight: 'calc(100vh - 220px)', overflow: 'auto' }">
    <template #title>正向发货明细</template>
    <a-alert class="pg-modal-alert">按平台订单号关联的整单发货信息；已发数量按商品数量汇总，发货单去重统计。</a-alert>
    <FieldGrid v-if="order" :items="fields" />
    <ShippingDetail v-if="order" :order="order" hide-alert />
  </a-modal>
</template>
