<script setup lang="ts">
/**
 * 带搜索的筛选下拉项（选项很多时用，如客户名称）：放在 <MFilterBar> 里，替代 <van-dropdown-item>。
 * 面板 = 顶部搜索框（bar 样式）+ 可滚动选项列表，整体最高高度与滚动条样式由 MFilterBar 统一提供（428，融合稿 22090:149900）。
 * 选「全部」值为空串；label 为未选时的标题（缺省用 allText）；已选值时标题主色加粗。
 *   <MFilterBar><MFilterSearchItem v-model="customer" :options="names" label="客户名称" all-text="全部客户" search-placeholder="搜索客户名称" /></MFilterBar>
 */
import { computed, ref } from 'vue';
import MSearch from './MSearch.vue';
const props = withDefaults(
  defineProps<{ options: string[]; allText?: string; label?: string; searchPlaceholder?: string }>(),
  { allText: '全部', searchPlaceholder: '请输入关键字' },
);
const model = defineModel<string>({ default: '' });
const kw = ref('');
const item = ref<{ toggle: (show?: boolean) => void } | null>(null);
const shown = computed(() => {
  const k = kw.value.trim();
  return k ? props.options.filter((o) => o.includes(k)) : props.options;
});
const title = computed(() => model.value || props.label || props.allText);
const pick = (v: string) => {
  model.value = v;
  item.value?.toggle(false);
};
</script>
<template>
  <van-dropdown-item ref="item" :title="title" :title-class="!!model ? 'is-selected' : ''" @closed="kw = ''">
    <div class="m-fsi">
      <MSearch v-model="kw" bar :placeholder="searchPlaceholder" />
      <div class="m-fsi__list">
        <button type="button" class="m-fsi__row" :class="{ 'm-fsi__row--on': !model }" @click="pick('')">
          <span>{{ allText }}</span><i v-if="!model" class="m-fsi__ok" />
        </button>
        <button
          v-for="o in shown"
          :key="o"
          type="button"
          class="m-fsi__row"
          :class="{ 'm-fsi__row--on': model === o }"
          @click="pick(o)"
        >
          <span>{{ o }}</span><i v-if="model === o" class="m-fsi__ok" />
        </button>
        <p v-if="!shown.length" class="m-fsi__empty">没有匹配的结果</p>
      </div>
    </div>
  </van-dropdown-item>
</template>
<style scoped>
.m-fsi {
  display: flex;
  flex-direction: column;
  max-height: var(--m-filter-panel-max, 428px);
}
.m-fsi__list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.m-fsi__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 12px 16px;
  border: 0;
  background: none;
  font: inherit;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-text-1);
  text-align: left;
}
.m-fsi__row--on {
  color: var(--m-primary);
  font-weight: var(--m-weight-medium);
}
.m-fsi__ok {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 1px;
  background: url('../../assets/icons/radio-checked.svg') center / 18px 18px no-repeat;
}
.m-fsi__empty {
  padding: 24px 16px;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
  color: var(--m-text-3);
  text-align: center;
}
</style>
