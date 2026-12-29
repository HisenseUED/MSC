<script setup lang="ts">
/**
 * 顶部状态栏 · Figma status-bar（S8QYNfrcCBwMcjiuhUlJZT 节点 2417:3503，44 高白底）
 * 固定样式：左侧时间，右侧蜂窝 / Wi-Fi / 电池。文字（时间）可变，其余固定。
 * H5 嵌 webview 时，真机顶部是系统状态栏；本组件用于：
 *   - 桌面预览 / 设计稿还原（默认绘制）
 *   - 需要 1:1 呈现设计稿时
 * 真机上若用系统状态栏，给 MNavBar 传 draw-status-bar=false，会退化成 safe-area 占位。
 */
withDefaults(defineProps<{ time?: string }>(), { time: '9:41' });
</script>

<template>
  <div class="m-statusbar">
    <span class="m-statusbar__time m-num">{{ time }}</span>
    <span class="m-statusbar__icons">
      <!-- 蜂窝信号 -->
      <svg class="m-statusbar__cellular" width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
        <rect x="0" y="8" width="3" height="4" rx="1" />
        <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
        <rect x="10" y="3" width="3" height="9" rx="1" />
        <rect x="15" y="0" width="3" height="12" rx="1" />
      </svg>
      <!-- Wi-Fi -->
      <svg class="m-statusbar__wifi" width="17" height="12" viewBox="0 0 17 12" aria-hidden="true">
        <path d="M8.5 2.2c2.7 0 5.2 1 7 2.8l-1.5 1.5a7.8 7.8 0 0 0-11 0L1.5 5A9.8 9.8 0 0 1 8.5 2.2Z" />
        <path d="M8.5 6c1.4 0 2.7.5 3.7 1.5l-1.5 1.5a3.1 3.1 0 0 0-4.4 0L4.8 7.5A5.2 5.2 0 0 1 8.5 6Z" />
        <circle cx="8.5" cy="10.4" r="1.4" />
      </svg>
      <!-- 电池 -->
      <span class="m-statusbar__battery" aria-label="电量">
        <span class="m-statusbar__battery-cap" />
      </span>
    </span>
  </div>
</template>

<style scoped>
.m-statusbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 20px;
  background: var(--m-bg-card);
  color: var(--m-text-1);
}

.m-statusbar__time {
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
}

.m-statusbar__icons {
  display: flex;
  align-items: center;
  gap: 5px;
}

.m-statusbar__cellular,
.m-statusbar__wifi {
  fill: var(--m-text-1);
}

.m-statusbar__battery {
  position: relative;
  display: inline-block;
  width: 24px;
  height: 12px;
  border: 1px solid currentColor;
  border-radius: 3px;
  opacity: 0.9;
}

.m-statusbar__battery::before {
  content: '';
  position: absolute;
  inset: 2px;
  border-radius: 1px;
  background: var(--m-text-1);
}

.m-statusbar__battery-cap {
  position: absolute;
  right: -3px;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
  height: 4px;
  border-radius: 0 1px 1px 0;
  background: currentColor;
  opacity: 0.4;
}
</style>
