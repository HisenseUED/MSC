<script setup lang="ts">
/**
 * 搜索框 · 信天翁搜索框规范（AhOuZSKobKwRsFV09qdMDv 节点 43:2939）
 * 基础形态：浅灰底 #F2F3F5 胶囊、44 高、左侧放大镜、placeholder；有输入时右侧出现清除按钮。
 * 可组合（按规范常见变体）：
 *   #prefix  左侧前缀（如「青岛市 ▾」地区下拉），与输入区之间一条竖分隔
 *   #suffix  右侧操作（「搜索」按钮 / 「查看管辖门店」链接 / 筛选 / 扫码等）
 * props：
 *   modelValue  v-model 文本
 *   placeholder 默认「请输入关键字」
 *   round       胶囊（默认 true）
 *   bar         吸顶搜索条（业务稿 5345:6851）：白底 44 高、px16 py6，内为 32 高 r16 灰胶囊；与筛选栏无分割线
 */
import { ref } from 'vue';

withDefaults(
  defineProps<{
    placeholder?: string;
    round?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    bar?: boolean;
  }>(),
  { placeholder: '请输入关键字', round: true, disabled: false, readonly: false, bar: false },
);

const model = defineModel<string>({ default: '' });
const emit = defineEmits<{ search: [value: string]; clear: [] }>();
const focused = ref(false);

const onClear = () => {
  model.value = '';
  emit('clear');
};
const onEnter = () => emit('search', model.value);
</script>

<template>
  <div class="m-search" :class="{ 'm-search--round': round, 'm-search--focus': focused, 'm-search--bar': bar }">
    <div v-if="$slots.prefix" class="m-search__prefix"><slot name="prefix" /></div>
    <div class="m-search__field">
      <svg class="m-search__icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="6.8" cy="6.8" r="5" fill="none" stroke="currentColor" stroke-width="1.6" />
        <line x1="10.6" y1="10.6" x2="14.5" y2="14.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      </svg>
      <input
        v-model="model"
        class="m-search__input"
        type="search"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        enterkeyhint="search"
        @focus="focused = true"
        @blur="focused = false"
        @keyup.enter="onEnter"
      />
      <button v-if="model && !readonly" type="button" class="m-search__clear" aria-label="清除" @click="onClear">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="8" fill="currentColor" />
          <path d="M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4" stroke="#fff" stroke-width="1.3" stroke-linecap="round" />
        </svg>
      </button>
    </div>
    <div v-if="$slots.suffix" class="m-search__suffix"><slot name="suffix" /></div>
  </div>
</template>

<style scoped>
.m-search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.m-search__prefix {
  flex: none;
  display: flex;
  align-items: center;
  align-self: stretch;
  padding-right: 10px;
  border-right: 1px solid var(--m-border);
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  font-weight: var(--m-weight-medium);
  color: var(--m-text-1);
}

.m-search__field {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  background: var(--m-bg-page); /* #F2F3F5，与 Figma 搜索框底色一致 */
  border-radius: 8px;
}

.m-search--round .m-search__field {
  border-radius: var(--m-radius-pill);
}

/* 有前缀时前缀与输入区同底、一体 */
.m-search:has(.m-search__prefix) {
  padding: 0 12px;
  background: var(--m-bg-page);
  border-radius: var(--m-radius-pill);
}

.m-search:has(.m-search__prefix) .m-search__field {
  background: transparent;
  padding: 0;
  padding-left: 10px;
}

.m-search__icon {
  flex: none;
  color: var(--m-text-3);
}

.m-search__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  background: transparent;
  outline: none;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-text-1);
  -webkit-appearance: none;
  appearance: none;
}

.m-search__input::placeholder {
  color: #939ca7;
}

/* 去掉原生 search 清除 */
.m-search__input::-webkit-search-decoration,
.m-search__input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}

.m-search__clear {
  flex: none;
  display: flex;
  padding: 0;
  border: 0;
  background: none;
  color: var(--m-text-3);
  cursor: pointer;
}

.m-search__suffix {
  flex: none;
  display: flex;
  align-items: center;
  gap: 12px;
}
/* 吸顶搜索条：白底 44，内 32 高 r16 灰胶囊 */
.m-search--bar {
  height: 44px;
  padding: 6px 16px;
  background: var(--m-bg-card);
}
.m-search--bar .m-search__field {
  height: 32px;
  border-radius: 16px;
}
</style>
