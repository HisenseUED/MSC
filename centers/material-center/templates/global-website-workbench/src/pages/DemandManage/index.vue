<script setup lang="ts">
import { isEn, t, tJoin, tList } from '@/i18n';
import { measureOpsWidth } from '@/utils/opsWidth';
/**
 * 全球官网需求管理（还原《海外官网.html》renderDemand / matchDemandFilter）
 * 两个页签（全球派发需求 / 区域提交需求），各自 10 个筛选字段 + 导出；
 * 两个页签均不提供编号检索；区域提交的区域负责人即发起人，不单设总部发起人。
 * （按产品要求去掉了「筛选方案」下拉、需求名称快捷搜索、筛选面板折叠钮与「保存方案」按钮）
 */
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import { IconDownload } from '@arco-iconbox/vue-pangea-mobile';
import FilterGrid, { type FilterDef } from '@/components/FilterGrid.vue';
import StatusTag from '@/components/StatusTag.vue';
import { session } from '@/store/session';
import {
  ALL_T1,
  ALL_T2,
  COUNTRIES,
  MANAGERS,
  REGION_ORDER,
  T1_SECTIONS,
  T1_STATUS,
  T1_TYPES,
  T2_SECTIONS,
  T2_STATUS,
  T2_TYPES,
  countryByCode,
  t1CodesText,
  t1Countries,
  t1Managers,
  visibleT1,
  visibleT2,
  type T1Row,
  type T2Row,
} from '@/data/mock';

type Tab = 't1' | 't2';
const route = useRoute();
const router = useRouter();
const tab = ref<Tab>(route.query.tab === 't2' ? 't2' : 't1');

/* ───── 筛选：草稿 / 生效分离 ───── */
interface Filter {
  name?: string;
  type?: string;
  section?: string;
  status?: string;
  country?: string;
  manager?: string;
  ops?: string;
  region?: string;
  initiator?: string;
  deadline?: string;
  expect?: string;
  online?: string;
}
const draft = reactive<Filter>({});
const applied = reactive<Filter>({});
const page = ref(1);
const pageSize = ref(10);

const clearObj = (o: Filter) => (Object.keys(o) as (keyof Filter)[]).forEach((k) => delete o[k]);
function resetAll() {
  clearObj(draft);
  clearObj(applied);
  page.value = 1;
}
watch(tab, resetAll);
// 从工作台「查看全部…」链接进入时按 query 切换页签
watch(
  () => route.query.tab,
  (v) => {
    if (v === 't1' || v === 't2') tab.value = v;
  },
);

const doQuery = () => {
  Object.assign(applied, draft);
  page.value = 1;
};
const doReset = () => {
  resetAll();
  Message.info(t('筛选条件已重置'));
};

/* ───── 筛选字段（只放该需求单真实存在的字段） ───── */
const defs = computed<FilterDef[]>(() =>
  tab.value === 't1'
    ? [
        { key: 'name', label: t('需求名称') },
        { key: 'type', label: t('需求类型') },
        { key: 'section', label: t('页面板块') },
        { key: 'status', label: t('状态') },
        { key: 'country', label: t('国家') },
        { key: 'manager', label: t('区域负责人') },
        { key: 'ops', label: t('总部运营') },
        { key: 'initiator', label: t('总部发起人') },
        { key: 'deadline', label: t('审核截至日期') },
        { key: 'online', label: t('正式上线日期') },
      ]
    : [
        { key: 'name', label: t('需求名称') },
        { key: 'type', label: t('需求类型') },
        { key: 'section', label: t('页面板块') },
        { key: 'status', label: t('状态') },
        { key: 'region', label: t('发起区域') },
        { key: 'country', label: t('国家') },
        { key: 'manager', label: t('区域负责人') },
        { key: 'ops', label: t('总部运营') },
        { key: 'expect', label: t('计划更新时间') },
        { key: 'online', label: t('正式上线日期') },
      ],
);
const typeOpts = computed(() => (tab.value === 't1' ? T1_TYPES : T2_TYPES));
const sectionOpts = computed(() => (tab.value === 't1' ? T1_SECTIONS : T2_SECTIONS));
const statusOpts = computed(() => Array.from(new Set(Object.values(tab.value === 't1' ? T1_STATUS : T2_STATUS).map((m) => m.label))));
const countryOpts = COUNTRIES.map((c) => ({ v: c.c, t: c.n }));
const opsOpts = computed(() => Array.from(new Set([...ALL_T1, ...ALL_T2].map((f) => f.opsName).filter(Boolean))));
const initiatorOpts = computed(() => Array.from(new Set(ALL_T1.map((f) => f.initiator).filter(Boolean))));

/* ───── 匹配（对应原型 matchDemandFilter） ───── */
function matchT1(f: T1Row): boolean {
  const cs = t1Countries(f);
  const c = cs[0];
  const a = applied;
  if (a.name && !f.name.includes(a.name)) return false;
  if (a.section && !f.sections.includes(a.section)) return false;
  if (a.status && T1_STATUS[f.status]?.label !== a.status) return false;
  if (a.country && !cs.some((x) => x.c === a.country)) return false;
  if (a.manager && c?.m !== a.manager) return false;
  if (a.initiator && f.initiator !== a.initiator) return false;
  if (a.ops && f.opsName !== a.ops) return false;
  if (a.type && !f.types.includes(a.type)) return false;
  if (a.deadline && f.deadline !== a.deadline) return false;
  if (a.online && f.online?.date !== a.online) return false;
  return true;
}
function matchT2(f: T2Row): boolean {
  const c = countryByCode(f.c);
  const a = applied;
  if (a.name && !f.name.includes(a.name)) return false;
  if (a.section && f.section !== a.section) return false;
  if (a.status && T2_STATUS[f.status]?.label !== a.status) return false;
  if (a.country && c.c !== a.country) return false;
  if (a.manager && f.manager !== a.manager) return false;
  if (a.region && c.r !== a.region) return false;
  if (a.ops && f.opsName !== a.ops) return false;
  if (a.type && f.type !== a.type) return false;
  if (a.expect && f.expectDate !== a.expect) return false;
  if (a.online && f.online?.date !== a.online) return false;
  return true;
}
const t1List = computed(() => visibleT1(session.role, session.manager).filter(matchT1));
const t2List = computed(() => visibleT2(session.role, session.manager).filter(matchT2));
const total = computed(() => (tab.value === 't1' ? t1List.value.length : t2List.value.length));

/* ───── 表格 ───── */
/** 操作列宽度规范（最宽 200px，按内容自适应）：本页只有「查看」 */
const opsWidth = computed(() => measureOpsWidth([[t('查看')], [t('操作')]]));
const t1Columns = computed(() => [
  { title: t('需求编号'), dataIndex: 'id', width: 170 },
  { title: t('需求名称'), slotName: 'name', width: 240, ellipsis: true, tooltip: true },
  { title: t('需求类型'), slotName: 'types', width: 180, ellipsis: true, tooltip: true },
  { title: t('国家'), slotName: 'countries', width: 160, ellipsis: true, tooltip: true },
  { title: t('区域负责人'), slotName: 'manager', width: isEn() ? 170 : 130, ellipsis: true, tooltip: true },
  { title: t('页面板块'), slotName: 'sections', width: 150, ellipsis: true, tooltip: true },
  { title: t('审核截至日期'), slotName: 'deadline', width: isEn() ? 210 : 150 },
  { title: t('状态'), slotName: 'status', width: 130 },
  { title: t('正式上线'), slotName: 'online', width: 120 },
  { title: t('操作'), slotName: 'ops', width: opsWidth.value, fixed: 'right' as const },
]);

const t2Columns = computed(() => [
  { title: t('需求编号'), dataIndex: 'id', width: 130 },
  { title: t('名称'), slotName: 'name2', width: 260, ellipsis: true, tooltip: true },
  { title: t('发送国家'), slotName: 'country', width: 120 },
  { title: t('区域负责人'), slotName: 'manager2', width: isEn() ? 170 : 130 },
  { title: t('总部运营'), slotName: 'ops2', width: isEn() ? 160 : 110 },
  { title: t('需求类型'), slotName: 'type2', width: 100 },
  { title: t('计划更新时间'), dataIndex: 'expectDate', width: isEn() ? 160 : 140 },
  { title: t('状态'), slotName: 'status', width: 130 },
  { title: t('正式上线'), slotName: 'online', width: 120 },
  { title: t('操作'), slotName: 'ops', width: opsWidth.value, fixed: 'right' as const },
]);

const onPage = (p: number) => (page.value = p);
const onPageSize = (s: number) => {
  pageSize.value = s;
  page.value = 1;
};
const view = (kind: Tab, id: string) => router.push(`/demand/${kind}/${encodeURIComponent(id)}`);
</script>

<template>
  <div class="dm">
    <div class="dm__head">
      <div class="dm__head-left">
        <h1 class="dm__title">{{ t('全球官网需求管理') }}</h1>
        <a-radio-group v-model="tab" type="button">
          <a-radio value="t1">{{ t('全球派发需求') }}</a-radio>
          <a-radio value="t2">{{ t('区域提交需求') }}</a-radio>
        </a-radio-group>
      </div>
      <a-button @click="Message.info(t('导出：原型演示'))">
        <template #icon><IconDownload /></template>
        {{ t('导出') }}
      </a-button>
    </div>

    <div class="dm__body">
      <FilterGrid :key="tab" :defs="defs" class="dm__filter" @query="doQuery" @reset="doReset">
        <template #field="{ def }">
          <a-input v-if="def.key === 'name'" v-model="draft.name" :placeholder="t('请输入')" allow-clear />
          <a-select v-else-if="def.key === 'type'" v-model="draft.type" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in typeOpts" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'section'" v-model="draft.section" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in sectionOpts" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'status'" v-model="draft.status" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in statusOpts" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'region'" v-model="draft.region" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in REGION_ORDER" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'country'" v-model="draft.country" :placeholder="t('请选择')" allow-clear allow-search>
            <a-option v-for="o in countryOpts" :key="o.v" :value="o.v">{{ t(o.t) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'manager'" v-model="draft.manager" :placeholder="t('请选择')" allow-clear allow-search>
            <a-option v-for="o in MANAGERS" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'ops'" v-model="draft.ops" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in opsOpts" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-select v-else-if="def.key === 'initiator'" v-model="draft.initiator" :placeholder="t('请选择')" allow-clear>
            <a-option v-for="o in initiatorOpts" :key="o" :value="o">{{ t(o) }}</a-option>
          </a-select>
          <a-date-picker v-else-if="def.key === 'deadline'" v-model="draft.deadline" style="width: 100%" />
          <a-date-picker v-else-if="def.key === 'expect'" v-model="draft.expect" style="width: 100%" />
          <a-date-picker v-else-if="def.key === 'online'" v-model="draft.online" style="width: 100%" />
        </template>
      </FilterGrid>

      <a-table
        v-if="tab === 't1'"
        :key="'t1'"
        class="dm__table"
        :columns="t1Columns"
        :data="t1List"
        row-key="id"
        :bordered="false"
        :scroll="{ x: 1700 }"
        :pagination="{ current: page, pageSize, total, showTotal: true, showJumper: true, showPageSize: true, pageSizeOptions: [10, 20, 30, 50] }"
        @page-change="onPage"
        @page-size-change="onPageSize"
      >
        <template #name="{ record }">{{ t(record.name) }}</template>
        <template #types="{ record }">{{ tJoin(record.types) }}</template>
        <template #countries="{ record }">{{ tList(t1CodesText(record)) }}</template>
        <template #manager="{ record }">{{ tList(t1Managers(record)) }}</template>
        <template #sections="{ record }">{{ tJoin(record.sections) }}</template>
        <template #deadline="{ record }">
          <div>{{ record.deadline }}</div>
          <div v-if="record.extendDeadline" class="dm__sub">{{ t('延期至 {d}', { d: record.extendDeadline }) }}</div>
        </template>
        <template #status="{ record }">
          <StatusTag :label="T1_STATUS[record.status].label" />
        </template>
        <template #online="{ record }">{{ record.online ? record.online.date : '—' }}</template>
        <template #ops="{ record }"><a-link @click="view('t1', record.id)">{{ t('查看') }}</a-link></template>
        <template #empty><a-empty :description="t('暂无全球派发记录')" /></template>
      </a-table>

      <a-table
        v-else
        :key="'t2'"
        class="dm__table"
        :columns="t2Columns"
        :data="t2List"
        row-key="id"
        :bordered="false"
        :scroll="{ x: 1380 }"
        :pagination="{ current: page, pageSize, total, showTotal: true, showJumper: true, showPageSize: true, pageSizeOptions: [10, 20, 30, 50] }"
        @page-change="onPage"
        @page-size-change="onPageSize"
      >
        <template #name2="{ record }">{{ t(record.name) }}</template>
        <template #manager2="{ record }">{{ t(record.manager) }}</template>
        <template #ops2="{ record }">{{ t(record.opsName) }}</template>
        <template #type2="{ record }">{{ t(record.type) }}</template>
        <template #country="{ record }">{{ t(countryByCode(record.c).n) }}</template>
        <template #status="{ record }">
          <StatusTag :label="T2_STATUS[record.status].label" />
        </template>
        <template #online="{ record }">{{ record.online ? record.online.date : '—' }}</template>
        <template #ops="{ record }"><a-link @click="view('t2', record.id)">{{ t('查看') }}</a-link></template>
        <template #empty><a-empty :description="t('暂无区域提交记录')" /></template>
      </a-table>
    </div>
  </div>
</template>

<style scoped>
.dm {
  min-height: 100%;
  background: var(--color-bg-1);
}
.dm__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
}
.dm__head-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dm__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  color: var(--color-text-1);
}
.dm__body {
  padding: 16px;
}
.dm__filter {
  margin-bottom: 16px;
}
.dm__sub {
  font-size: 12px;
  color: var(--color-text-3);
}
</style>
