<script setup lang="ts">
/**
 * 表单 / 详情整页外壳（新建 / 编辑 / 查看 页统一使用）
 * 标题栏（#head：返回箭头 + 标题 + 操作按钮）锁顶不随内容滚动，只有下方内容区上下滚动，滚动条只出现在内容区。
 * 不用 position: sticky（滚动条会穿过标题栏）：根节点占满父容器高度，标题栏 flex:none，内容区 flex:1 + overflow-y:auto。
 */
</script>

<template>
  <div class="fps">
    <div class="fps__head"><slot name="head" /></div>
    <div class="fps__body"><slot /></div>
  </div>
</template>

<style scoped>
.fps {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  min-height: 0;
  background: var(--color-bg-1);
}
.fps__head {
  flex: none;
}
.fps__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
</style>
