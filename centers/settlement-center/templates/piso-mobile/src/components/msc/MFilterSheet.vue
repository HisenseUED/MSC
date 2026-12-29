<script setup lang="ts">
/**
 * 底部弹窗 · 综合筛选 · 融合项目设计稿 1537:128212「底部弹窗_综合筛选」（fileKey fDUOekCZB3Iq6MEB69sTBH）
 * 白底顶部圆角 16、高 628（最大 85vh）；标题栏 46「筛选」+ 右侧 22 灰圆关闭；
 * 左侧 80 宽导航：当前项白底 + 主色 14 Medium + 左侧 3×16 主色竖条（圆角 2），其余 #F2F3F5 底 14 Regular；
 * 右侧内容区 px8 pt12，分组间距 24：分组标题 14/20 Medium（选项多时右侧「展开 / 收起」12 Medium text-3 + 12 箭头），
 *   选项按钮 h32 r16 12/18，行内间距 4、行间 8；未选 fill-2 底，已选 #ECF8F8 底 + 0.5 主色边框 + 主色 Medium；
 *   输入类分组：fill-2 底 r16 h32 输入框。
 * 底部：重置（线框绿）/ 确定（主色）44 胶囊等宽，间距 16，pt16 px16 pb4 + 安全区。
 * v-model：{ [section.key]: string | string[] }；点「确定」才写回，重置清空草稿。
 */
import { nextTick, reactive, ref, watch } from 'vue';
import closeIcon from '@/assets/icons/popup-close.svg';

export interface FilterSection {
  key: string;
  title: string;
  /** chips：按钮选项；input：文本输入 */
  type?: 'chips' | 'input';
  options?: { text: string; value: string }[];
  multiple?: boolean;
  /** 每行按钮数，默认 3；长文案用 1 */
  cols?: 1 | 2 | 3;
  placeholder?: string;
}
type Value = Record<string, string | string[]>;

const props = withDefaults(defineProps<{ title?: string; sections: FilterSection[] }>(), { title: '筛选' });
const show = defineModel<boolean>('show', { default: false });
const model = defineModel<Value>({ default: () => ({}) });
const emit = defineEmits<{ confirm: [value: Value]; reset: [] }>();

const draft = reactive<Value>({});
const expanded = reactive<Record<string, boolean>>({});
const active = ref(props.sections[0]?.key ?? '');
const bodyRef = ref<HTMLElement | null>(null);

const emptyOf = (s: FilterSection) => (s.multiple ? [] : '');
const load = () => {
  props.sections.forEach((s) => {
    const v = model.value[s.key];
    draft[s.key] = Array.isArray(v) ? [...v] : (v ?? emptyOf(s));
  });
};
watch(show, (v) => {
  if (!v) return;
  load();
  active.value = props.sections[0]?.key ?? '';
  nextTick(() => bodyRef.value?.scrollTo({ top: 0 }));
});

const isOn = (s: FilterSection, v: string) => (s.multiple ? (draft[s.key] as string[]).includes(v) : draft[s.key] === v);
const toggle = (s: FilterSection, v: string) => {
  if (s.multiple) {
    const arr = draft[s.key] as string[];
    const i = arr.indexOf(v);
    if (i >= 0) arr.splice(i, 1);
    else arr.push(v);
  } else {
    draft[s.key] = draft[s.key] === v ? '' : v;
  }
};
/** 超过 2 行的分组默认收起 */
const limitOf = (s: FilterSection) => (s.cols ?? 3) * 2;
const visibleOptions = (s: FilterSection) => {
  const opts = s.options ?? [];
  return expanded[s.key] || opts.length <= limitOf(s) ? opts : opts.slice(0, limitOf(s));
};

const jump = (key: string) => {
  active.value = key;
  const el = bodyRef.value?.querySelector<HTMLElement>(`[data-sec="${key}"]`);
  if (el && bodyRef.value) bodyRef.value.scrollTo({ top: el.offsetTop - 12, behavior: 'smooth' });
};
const onScroll = () => {
  const box = bodyRef.value;
  if (!box) return;
  const secs = Array.from(box.querySelectorAll<HTMLElement>('[data-sec]'));
  const hit = [...secs].reverse().find((el) => el.offsetTop - 12 <= box.scrollTop + 4);
  if (hit) active.value = hit.dataset.sec ?? active.value;
};

const reset = () => {
  props.sections.forEach((s) => {
    draft[s.key] = emptyOf(s);
  });
  emit('reset');
};
const confirm = () => {
  const out: Value = {};
  props.sections.forEach((s) => {
    const v = draft[s.key];
    out[s.key] = Array.isArray(v) ? [...v] : v;
  });
  model.value = out;
  emit('confirm', out);
  show.value = false;
};
</script>
<template>
  <!-- 不 teleport 到 body：留在 MobileShell 内，桌面预览时弹层宽度跟随 375 外壳 -->
  <van-popup v-model:show="show" position="bottom" round class="m-filtersheet">
    <div class="m-filtersheet__bar">
      <p class="m-filtersheet__title">{{ title }}</p>
      <button type="button" class="m-filtersheet__close" aria-label="关闭" @click="show = false">
        <img :src="closeIcon" alt="" width="22" height="22" />
      </button>
    </div>
    <div class="m-filtersheet__main">
      <nav class="m-filtersheet__nav">
        <button
          v-for="s in sections"
          :key="s.key"
          type="button"
          class="m-filtersheet__nav-item"
          :class="{ 'is-active': active === s.key }"
          @click="jump(s.key)"
        >
          {{ s.title }}
        </button>
      </nav>
      <div ref="bodyRef" class="m-filtersheet__body" @scroll="onScroll">
        <section v-for="s in sections" :key="s.key" :data-sec="s.key" class="m-filtersheet__sec">
          <div class="m-filtersheet__sec-head">
            <span>{{ s.title }}</span>
            <button
              v-if="(s.type ?? 'chips') === 'chips' && (s.options?.length ?? 0) > limitOf(s)"
              type="button"
              class="m-filtersheet__fold"
              @click="expanded[s.key] = !expanded[s.key]"
            >
              {{ expanded[s.key] ? '收起' : '展开' }}
              <van-icon :name="expanded[s.key] ? 'arrow-up' : 'arrow-down'" size="12" />
            </button>
          </div>
          <input
            v-if="s.type === 'input'"
            v-model="draft[s.key]"
            class="m-filtersheet__input"
            type="search"
            :placeholder="s.placeholder ?? '请输入'"
          />
          <div v-else class="m-filtersheet__chips" :style="{ gridTemplateColumns: `repeat(${s.cols ?? 3}, minmax(0, 1fr))` }">
            <button
              v-for="o in visibleOptions(s)"
              :key="o.value"
              type="button"
              class="m-filtersheet__chip"
              :class="{ 'is-on': isOn(s, o.value) }"
              :aria-pressed="isOn(s, o.value)"
              @click="toggle(s, o.value)"
            >
              {{ o.text }}
            </button>
          </div>
        </section>
      </div>
    </div>
    <div class="m-filtersheet__cta">
      <van-button plain type="primary" round @click="reset">重置</van-button>
      <van-button type="primary" round @click="confirm">确定</van-button>
    </div>
  </van-popup>
</template>
<style scoped>
.m-filtersheet {
  display: flex;
  flex-direction: column;
  height: 628px;
  max-height: 85%;
  overflow: hidden;
  background: var(--m-bg-card);
}
.m-filtersheet__bar {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: 46px;
}
.m-filtersheet__title {
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.m-filtersheet__close {
  position: absolute;
  top: 12px;
  right: 16px;
  display: flex;
  padding: 0;
  border: 0;
  background: none;
}
.m-filtersheet__main {
  display: flex;
  flex: 1;
  min-height: 0;
}
.m-filtersheet__nav {
  display: flex;
  flex: none;
  flex-direction: column;
  width: 80px;
  overflow-y: auto;
  background: var(--m-bg-page);
  scrollbar-width: none;
}
.m-filtersheet__nav-item {
  position: relative;
  padding: 12px;
  border: 0;
  background: var(--m-bg-page);
  font: inherit;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-text-1);
  text-align: left;
}
.m-filtersheet__nav-item.is-active {
  border-radius: 0 8px 8px 0;
  background: var(--m-bg-card);
  font-weight: var(--m-weight-medium);
  color: var(--m-primary);
}
.m-filtersheet__nav-item.is-active::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 3px;
  height: 16px;
  border-radius: 2px;
  background: var(--m-primary);
  transform: translateY(-50%);
}
.m-filtersheet__body {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
  padding: 12px 8px 24px;
  overflow-y: auto;
  scrollbar-width: none;
}
.m-filtersheet__sec {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.m-filtersheet__sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}
.m-filtersheet__fold {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-3);
}
.m-filtersheet__chips {
  display: grid;
  gap: 8px 4px;
}
.m-filtersheet__chip {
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
.m-filtersheet__chip.is-on {
  border-color: var(--m-primary);
  background: var(--m-primary-soft);
  font-weight: var(--m-weight-medium);
  color: var(--m-primary);
}
.m-filtersheet__input {
  box-sizing: border-box;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 16px;
  background: var(--m-bg-page);
  font: inherit;
  font-size: var(--m-font-12);
  color: var(--m-text-1);
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}
.m-filtersheet__input::placeholder {
  color: var(--m-text-3);
}
.m-filtersheet__cta {
  display: flex;
  flex: none;
  gap: 16px;
  padding: 16px 16px calc(4px + env(safe-area-inset-bottom));
  background: var(--m-bg-card);
}
.m-filtersheet__cta :deep(.van-button) {
  flex: 1;
  height: 44px;
  font-size: 16px;
}
</style>
