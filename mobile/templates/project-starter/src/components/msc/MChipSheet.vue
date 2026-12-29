<script setup lang="ts">
/**
 * 底部弹窗 · 筛选/多选（选项按钮组）· 融合项目设计稿 1193:60033「底部弹窗_筛选_物料组」（fileKey fDUOekCZB3Iq6MEB69sTBH）
 * 白底顶部圆角 16、总高最大 540；标题栏 46（居中标题 16/22 Medium + 右侧 22 灰圆关闭图标）；
 * 内容区一排 3 个胶囊按钮（h32 r16，12/18，横向 gap 8、纵向 gap 8，左右内边距 16），超出滚动：
 *   未选 fill-2 #F2F3F5 底 + text-1 Regular；已选 #ECF8F8 底 + 0.5 主色边框 + 主色 Medium。
 * 底部 CTA「确定」44 高胶囊。默认多选；multiple=false 时点选即单选。
 * v-model：已选值数组；v-model:show 控制显隐。
 */
import { ref, watch } from 'vue';
import closeIcon from '@/assets/icons/popup-close.svg';

const props = withDefaults(
  defineProps<{
    title?: string;
    options: string[];
    multiple?: boolean;
    /** 每行按钮数：默认 3；选项文案较长（公司名）时用 1 或 2 */
    cols?: 1 | 2 | 3;
  }>(),
  { title: '请选择', multiple: true, cols: 3 },
);
const show = defineModel<boolean>('show', { default: false });
const model = defineModel<string[]>({ default: () => [] });
const emit = defineEmits<{ confirm: [value: string[]] }>();

const draft = ref<string[]>([]);
watch(show, (v) => {
  if (v) draft.value = [...model.value];
});

const toggle = (o: string) => {
  const i = draft.value.indexOf(o);
  if (!props.multiple) {
    draft.value = [o];
    return;
  }
  if (i >= 0) draft.value.splice(i, 1);
  else draft.value.push(o);
};

const onConfirm = () => {
  // 按 options 顺序输出，避免点选顺序影响展示
  model.value = props.options.filter((o) => draft.value.includes(o));
  emit('confirm', model.value);
  show.value = false;
};
</script>
<template>
  <!-- 不 teleport 到 body：留在 MobileShell 内，桌面预览时弹层宽度跟随 375 外壳 -->
  <van-popup v-model:show="show" position="bottom" round class="m-chipsheet">
    <div class="m-chipsheet__bar">
      <p class="m-chipsheet__title">{{ title }}</p>
      <button type="button" class="m-chipsheet__close" aria-label="关闭" @click="show = false">
        <img :src="closeIcon" alt="" width="22" height="22" />
      </button>
    </div>
    <div class="m-chipsheet__body">
      <div class="m-chipsheet__grid" :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }">
        <button
          v-for="o in options"
          :key="o"
          type="button"
          class="m-chipsheet__chip"
          :class="{ 'is-active': draft.includes(o) }"
          :aria-pressed="draft.includes(o)"
          @click="toggle(o)"
        >
          {{ o }}
        </button>
      </div>
    </div>
    <div class="m-chipsheet__cta">
      <van-button type="primary" block round @click="onConfirm">确定</van-button>
    </div>
  </van-popup>
</template>
<style scoped>
.m-chipsheet {
  display: flex;
  flex-direction: column;
  max-height: 540px;
  overflow: hidden;
  background: var(--m-bg-card);
}
.m-chipsheet__bar {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: 46px;
  margin-bottom: 8px;
}
.m-chipsheet__title {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.m-chipsheet__close {
  position: absolute;
  top: 12px;
  right: 16px;
  display: flex;
  padding: 0;
  border: 0;
  background: none;
}
.m-chipsheet__body {
  flex: 1;
  min-height: 0;
  padding: 0 16px;
  overflow-y: auto;
}
.m-chipsheet__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.m-chipsheet__chip {
  box-sizing: border-box;
  min-height: 32px;
  padding: 7px 12px;
  border: 0.5px solid transparent;
  border-radius: 16px;
  background: var(--m-bg-page);
  font: inherit;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-1);
  text-align: center;
}
.m-chipsheet__chip.is-active {
  border-color: var(--m-primary);
  background: var(--m-primary-soft);
  color: var(--m-primary);
  font-weight: var(--m-weight-medium);
}
.m-chipsheet__cta {
  flex: none;
  padding: 16px 16px calc(4px + env(safe-area-inset-bottom));
}
.m-chipsheet__cta :deep(.van-button) {
  height: 44px;
  font-size: 16px;
}
</style>
