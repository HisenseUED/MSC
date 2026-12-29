<script setup lang="ts">
/**
 * 页面模块分区（新建 / 编辑 / 查看 页统一使用）
 * - 标题左侧三角（IconCaretRight，展开时旋转 90°），点标题或三角收起 / 展开，内容用 v-show 保留表单状态；
 * - 每个模块下方 1px --color-border-2 横线（收起后横线仍保留），最后一个模块不加线；
 * - 标题右侧可放 #tag（计数 tag、小问号提示等），点击它不会触发收起；#extra 放右侧操作。
 */
import { ref } from 'vue';
import { IconCaretRight } from '@arco-design/web-vue/es/icon';

defineProps<{ title: string }>();
const open = ref(true);
</script>

<template>
  <section class="ds">
    <div class="ds__head" role="button" tabindex="0" :aria-expanded="open" @click="open = !open" @keydown.enter="open = !open">
      <span class="ds__title">
        <IconCaretRight class="ds__caret" :class="{ 'is-open': open }" />
        {{ title }}
        <span v-if="$slots.tag" class="ds__tag" @click.stop><slot name="tag" /></span>
      </span>
      <span @click.stop><slot name="extra" /></span>
    </div>
    <div v-show="open" class="ds__body"><slot /></div>
  </section>
</template>

<style scoped>
.ds {
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--color-border-2);
}
.ds:last-child {
  padding-bottom: 0;
  margin-bottom: 0;
  border-bottom: 0;
}
.ds__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
  cursor: pointer;
}
.ds__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.ds__tag {
  display: inline-flex;
  align-items: center;
  font-weight: 400;
}
.ds__caret {
  font-size: 12px;
  color: var(--color-text-3);
  transition: transform 0.2s;
}
.ds__caret.is-open {
  transform: rotate(90deg);
}
.ds__body {
  padding-top: 12px;
}
</style>
