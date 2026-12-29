<script setup lang="ts">
/**
 * 标签
 * - outline：Figma tag（2537:10996）描边 0.5、圆角 4、10/14 Medium，用于规则/属性说明（如「订单最高可用100%」）
 * - weak：弱化绿 tag（信天翁 163:1806）浅绿底 #ECF8F8、无描边、圆角 4、px4 py2、主色 10/14 Medium，用于产品品类等分类标签
 * - light：状态胶囊，浅底 + 同色文字，12/18；状态必须同时有颜色和文字
 */
withDefaults(
  defineProps<{
    color?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'default';
    variant?: 'outline' | 'light' | 'weak';
  }>(),
  { color: 'primary', variant: 'light' },
);
</script>

<template>
  <span class="m-tag" :class="[`m-tag--${variant}`, `m-tag--${color}`]"><slot /></span>
</template>

<style scoped>
.m-tag {
  display: inline-flex;
  align-items: center;
  flex: none;
  border-radius: var(--m-radius-ctrl);
  font-weight: var(--m-weight-medium);
  white-space: nowrap;
}

.m-tag--outline {
  padding: 2px 4px;
  font-size: var(--m-font-10);
  line-height: var(--m-lh-10);
  border: 0.5px solid currentColor;
}

.m-tag--weak {
  padding: 2px 4px;
  font-size: var(--m-font-10);
  line-height: var(--m-lh-10);
  color: var(--m-primary);
  background: var(--m-primary-soft);
}
.m-tag--light {
  padding: 1px 6px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
}

.m-tag--primary { color: var(--m-primary); }
.m-tag--success { color: var(--m-success); }
.m-tag--warning { color: var(--m-warning); }
.m-tag--danger { color: var(--m-danger); }
.m-tag--info { color: var(--m-info); }
.m-tag--purple { color: #722ed1; }
.m-tag--default { color: var(--m-text-2); }

.m-tag--light.m-tag--primary { background: var(--m-primary-light); }
.m-tag--light.m-tag--success { background: var(--m-success-light); }
.m-tag--light.m-tag--warning { background: var(--m-warning-light); }
.m-tag--light.m-tag--purple { background: #f5e8ff; }
.m-tag--light.m-tag--danger { background: var(--m-danger-light); }
.m-tag--light.m-tag--info { background: var(--m-info-light); }
.m-tag--light.m-tag--default { background: var(--m-bg-page); }
</style>
