<script setup lang="ts">
/** 空状态：Vant Empty 包一层，统一文案和尺寸 */
withDefaults(defineProps<{ description?: string }>(), { description: '暂无数据' });
</script>

<template>
  <div class="m-empty">
    <van-empty :description="description" image-size="96">
      <slot />
    </van-empty>
  </div>
</template>

<style scoped>
.m-empty {
  background: var(--m-bg-card);
  border-radius: var(--m-radius-card);
}
</style>
