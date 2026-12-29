<script setup lang="ts">
/**
 * 移动端外壳：
 * - 手机上铺满视口；桌面预览时固定 375 宽居中，模拟手机屏
 * - transform 让内部 position:fixed 的弹层（van-popup / action-sheet）相对外壳定位，
 *   桌面预览时弹层不会铺满整个浏览器
 */
</script>

<template>
  <div class="m-shell">
    <router-view />
  </div>
</template>

<style scoped>
.m-shell {
  position: relative;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  margin: 0 auto;
  overflow: hidden;
  background: var(--m-bg-page);
  transform: translateZ(0);
}

@media (min-width: 500px) {
  .m-shell {
    max-width: 375px;
    box-shadow: 0 0 24px rgba(0, 0, 0, 0.08);
  }
}
</style>
