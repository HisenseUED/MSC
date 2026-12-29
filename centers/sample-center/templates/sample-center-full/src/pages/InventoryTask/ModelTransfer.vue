<script setup lang="ts">
/**
 * 型号范围穿梭框：左侧「品牌 → 系列 → 型号」树（可勾选、可搜索），右侧已选列表（可勾选、可搜索）。
 * v-model 为已选型号的 key 列表（品牌|系列|型号）；scope 为可选品牌范围（null = 全部）。
 */
import { computed, ref, watch } from 'vue';
import { IconRight, IconLeft } from '@arco-iconbox/vue-pangea-mobile';
import { MODEL_DATA } from '@/data/inventory';

const props = defineProps<{ modelValue: string[]; scope: string[] | null }>();
const emit = defineEmits<{ (e: 'update:modelValue', v: string[]): void }>();

interface Leaf {
  key: string;
  brand: string;
  series: string;
  label: string;
  name: string;
}
const allLeaves: Leaf[] = [];
MODEL_DATA.forEach((b) =>
  b.children.forEach((s) =>
    s.leaves.forEach((l) =>
      allLeaves.push({
        key: `${b.name}|${s.name}|${l.name}`,
        brand: b.name,
        series: s.name,
        name: l.name,
        label: l.name + (l.tag ? '·' + l.tag : ''),
      }),
    ),
  ),
);

const selected = computed(() => new Set(props.modelValue));
const inScope = (brand: string) => !props.scope || props.scope.includes(brand);

// ====== 左：树 ======
const kwL = ref('');
const checkedL = ref<string[]>([]);
interface TreeNode {
  key: string;
  title: string;
  children?: TreeNode[];
}
const tree = computed<TreeNode[]>(() => {
  const kw = kwL.value.trim().toLowerCase();
  const hit = (l: Leaf) => !kw || [l.label, l.brand, l.series].some((x) => x.toLowerCase().includes(kw));
  const out: TreeNode[] = [];
  MODEL_DATA.forEach((b) => {
    if (!inScope(b.name)) return;
    const sers: TreeNode[] = [];
    b.children.forEach((s) => {
      const leaves = allLeaves.filter((l) => l.brand === b.name && l.series === s.name && !selected.value.has(l.key) && hit(l));
      if (leaves.length) sers.push({ key: `${b.name}|${s.name}`, title: s.name, children: leaves.map((l) => ({ key: l.key, title: l.label })) });
    });
    if (sers.length) out.push({ key: b.name, title: b.name, children: sers });
  });
  return out;
});
const availCount = computed(() => allLeaves.filter((l) => inScope(l.brand) && !selected.value.has(l.key)).length);
const leafKeySet = new Set(allLeaves.map((l) => l.key));
const checkedLeaves = computed(() => checkedL.value.filter((k) => leafKeySet.has(k)));

// ====== 右：已选 ======
const kwR = ref('');
const checkedR = ref<string[]>([]);
const selectedLeaves = computed(() => {
  const kw = kwR.value.trim().toLowerCase();
  return allLeaves.filter((l) => selected.value.has(l.key) && inScope(l.brand) && (!kw || [l.label, l.brand, l.series].some((x) => x.toLowerCase().includes(kw))));
});

function moveRight() {
  emit('update:modelValue', Array.from(new Set([...props.modelValue, ...checkedLeaves.value])));
  checkedL.value = [];
}
function moveLeft() {
  const drop = new Set(checkedR.value);
  emit('update:modelValue', props.modelValue.filter((k) => !drop.has(k)));
  checkedR.value = [];
}

// 范围变化时，剔除范围外的已选
watch(
  () => props.scope,
  () => {
    emit('update:modelValue', props.modelValue.filter((k) => inScope(k.split('|')[0])));
    checkedL.value = [];
    checkedR.value = [];
  },
);
</script>

<template>
  <div class="pg-mt">
    <div class="pg-mt__panel">
      <div class="pg-mt__head">待选 <b>{{ availCount }}</b> 项</div>
      <a-input v-model="kwL" class="pg-mt__search" placeholder="请输入搜索内容" allow-clear size="small" />
      <div class="pg-mt__list">
        <a-tree
          v-if="tree.length"
          v-model:checked-keys="checkedL"
          :data="tree"
          checkable
          :default-expand-all="true"
          :key="kwL"
          block-node
        />
        <div v-else class="pg-mt__empty">暂无数据</div>
      </div>
    </div>
    <div class="pg-mt__mid">
      <a-button class="pg-mt__arrow" type="text" size="small" :disabled="!checkedLeaves.length" @click="moveRight"><template #icon><IconRight /></template></a-button>
      <a-button class="pg-mt__arrow" type="text" size="small" :disabled="!checkedR.length" @click="moveLeft"><template #icon><IconLeft /></template></a-button>
    </div>
    <div class="pg-mt__panel">
      <div class="pg-mt__head">已选 <b>{{ modelValue.length }}</b> 项</div>
      <a-input v-model="kwR" class="pg-mt__search" placeholder="请输入搜索内容" allow-clear size="small" />
      <div class="pg-mt__list">
        <a-checkbox-group v-if="selectedLeaves.length" v-model="checkedR" direction="vertical">
          <a-checkbox v-for="l in selectedLeaves" :key="l.key" :value="l.key">
            {{ l.label }}<span class="pg-mt__path">{{ l.brand }} / {{ l.series }}</span>
          </a-checkbox>
        </a-checkbox-group>
        <div v-else class="pg-mt__empty">暂无数据</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pg-mt {
  display: flex;
  align-items: stretch;
  gap: 12px;
}
.pg-mt__panel {
  flex: 1;
  min-width: 0;
  border: 1px solid var(--color-border-2);
  border-radius: var(--border-radius-medium);
  background: var(--color-bg-1);
}
.pg-mt__head {
  padding: 8px 12px;
  background: var(--color-fill-2);
  border-radius: var(--border-radius-medium) var(--border-radius-medium) 0 0;
  font-size: 13px;
  color: var(--color-text-2);
  border-bottom: 1px solid var(--color-border-2);
}
.pg-mt__head b {
  color: rgb(var(--primary-6));
}
.pg-mt__search {
  width: calc(100% - 24px);
  margin: 8px 12px 0;
}
.pg-mt__list {
  height: 260px;
  padding: 8px 12px;
  overflow-y: auto;
}
.pg-mt__mid {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}
.pg-mt__arrow {
  background: none;
  border: none;
  color: var(--color-fill-5);
}
.pg-mt__arrow:hover:not(:disabled) {
  background: none;
}
.pg-mt__arrow[disabled] {
  color: var(--color-text-4);
  background: none;
}
.pg-mt__empty {
  padding-top: 90px;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-3);
}
.pg-mt__path {
  margin-left: 8px;
  font-size: 12px;
  color: var(--color-text-3);
}
</style>
