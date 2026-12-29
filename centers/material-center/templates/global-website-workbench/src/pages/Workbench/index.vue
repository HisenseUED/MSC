<script setup lang="ts">
import { isEn, t, tJoin, tList } from '@/i18n';
import { measureOpsWidth } from '@/utils/opsWidth';
/**
 * 全球官网工作台（内容与交互以《海外官网.html》原型为准，样式参考 Figma 素材中心工作台）
 * 左：当地需求工作台（区域提交）→ 全球需求工作台（全球派发）；右：最新动态消息。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Message } from '@arco-design/web-vue';
import { IconRefresh, IconPlus } from '@arco-design/web-vue/es/icon';
import T1Dialogs from '@/components/T1Dialogs.vue';
import StatusTag from '@/components/StatusTag.vue';
import { session, sendResult } from '@/store/session';
import av0 from '@/assets/avatars/av0.png';
import av1 from '@/assets/avatars/av1.png';
import av2 from '@/assets/avatars/av2.png';
import av3 from '@/assets/avatars/av3.png';
import {
  MESSAGES,
  OPS_SCOPE,
  ROLE_META,
  T1_STATUS,
  T2_STATUS,
  t1Managers,
  t2CountryName,
  visibleT1,
  visibleT2,
  type StatusMeta,
  type T1Row,
  type T2Row,
} from '@/data/mock';

const router = useRouter();
/** 动态消息头像（取自 Figma 动态消息稿，按稿面顺序循环） */
const AVATARS = [av1, av0, av2, av3, av0, av2, av0];
const PAGE_SIZE = 10;
const isHq = computed(() => session.role === 'initiator' || session.role === 'owner');
const canCreate = computed(() => isHq.value || session.role === 'regional');
const viewLabel = computed(() =>
  session.role === 'regional' ? t('区域负责人（{m}）', { m: t(session.manager) }) : t(ROLE_META[session.role].title),
);

/* ───── 加载态（刷新 / 切换角色时短暂展示） ───── */
const loading = ref(true);
let timer: ReturnType<typeof setTimeout> | undefined;
const reload = (silent = false) => {
  loading.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => {
    loading.value = false;
    if (!silent) Message.success(t('数据已刷新'));
  }, 400);
};
onMounted(() => reload(true));
onBeforeUnmount(() => clearTimeout(timer));

/* ───── 状态筛选 ───── */
const t1Filter = ref('');
const t2Filter = ref('');
const t1Page = ref(1);
const t2Page = ref(1);
const t1Size = ref(PAGE_SIZE);
const t2Size = ref(PAGE_SIZE);
const labelsOf = (meta: Record<string, StatusMeta>) => Array.from(new Set(Object.values(meta).map((m) => m.label)));
const t1Options = labelsOf(T1_STATUS);
const t2Options = labelsOf(T2_STATUS);

watch(
  () => [session.role, session.manager],
  () => {
    t1Filter.value = '';
    t2Filter.value = '';
    t1Page.value = 1;
    t2Page.value = 1;
    reload(true);
  },
);
watch(t1Filter, () => (t1Page.value = 1));
watch(t2Filter, () => (t2Page.value = 1));

const t1All = computed<T1Row[]>(() => visibleT1(session.role, session.manager));
const t2All = computed<T2Row[]>(() => visibleT2(session.role, session.manager));
const t1List = computed(() =>
  t1Filter.value ? t1All.value.filter((f) => T1_STATUS[f.status].label === t1Filter.value) : t1All.value,
);
const t2Filtered = computed(() =>
  t2Filter.value ? t2All.value.filter((f) => T2_STATUS[f.status].label === t2Filter.value) : t2All.value,
);

const t1Count = computed(() => {
  const base = t('共 {n} 条', { n: t1List.value.length });
  if (t1Filter.value) return `${base} · ${t('全部 {n} 条', { n: t1All.value.length })}`;
  if (session.role === 'ops') return `${base} · ${t('负责{region} {n} 个国家', { region: t(OPS_SCOPE.region), n: OPS_SCOPE.codes.length })}`;
  return `${base} · ${t('已上线表单保留2周')}`;
});
const t2Count = computed(() => {
  const base = t('共 {n} 条', { n: t2Filtered.value.length });
  return t2Filter.value ? `${base} · ${t('全部 {n} 条', { n: t2All.value.length })}` : base;
});

/* ───── 表格列 ───── */
/* 「操作」列规范：最宽 200px；按钮总宽超过 200px 则换行，不超过则按内容自适应（按本页最宽一行计算） */
const pageRows = <R,>(list: R[], page: number, size: number): R[] => list.slice((page - 1) * size, page * size);
const t2OpsLabels = (f: T2Row): string[] => [t('查看'), ...(canAudit(f) ? [t('审核')] : [])];
const t1OpsLabels = (f: T1Row): string[] => [t('查看'), ...(canResend(f) ? [t('再次发送'), t('关闭')] : canPublish(f) ? [t('上线发布')] : [])];
const t2OpsWidth = computed(() =>
  measureOpsWidth([...pageRows(t2Filtered.value, t2Page.value, t2Size.value).map(t2OpsLabels), [t('操作')]]),
);
const t1OpsWidth = computed(() =>
  measureOpsWidth([...pageRows(t1List.value, t1Page.value, t1Size.value).map(t1OpsLabels), [t('操作')]]),
);
const t2Columns = computed(() => [
  { title: t('状态'), slotName: 'status', width: isEn() ? 190 : 130 },
  { title: t('名称'), slotName: 'name', ellipsis: true, tooltip: true },
  { title: t('区域负责人'), slotName: 'manager', width: isEn() ? 160 : 130 },
  { title: t('总部运营'), slotName: 'opsName', width: isEn() ? 160 : 100 },
  { title: t('计划更新时间'), dataIndex: 'expectDate', width: isEn() ? 150 : 130 },
  { title: t('操作'), slotName: 'ops', width: t2OpsWidth.value },
]);
const t1Columns = computed(() => [
  { title: t('状态'), slotName: 'status', width: isEn() ? 190 : 130 },
  { title: t('需求名称'), slotName: 'name', ellipsis: true, tooltip: true, width: 260 },
  { title: t('需求类型'), slotName: 'types', ellipsis: true, tooltip: true, width: 180 },
  { title: t('区域负责人'), slotName: 'manager', ellipsis: true, tooltip: true, width: isEn() ? 160 : 130 },
  { title: t('审核截至日期'), slotName: 'deadline', width: isEn() ? 170 : 150 },
  { title: t('计划上线日期'), slotName: 'launch', width: 190 },
  { title: t('正式上线日期'), slotName: 'online', width: isEn() ? 150 : 130 },
  { title: t('操作'), slotName: 'ops', width: t1OpsWidth.value },
]);
/** 两张表统一的完整分页：共 N 条 + 页码 + 每页条数 + 跳页 */
const makePagination = (current: number, pageSize: number, total: number) => ({
  current,
  pageSize,
  total,
  showTotal: true,
  showJumper: true,
  showPageSize: true,
  pageSizeOptions: [10, 20, 30, 50],
});
const t1Pagination = computed(() => makePagination(t1Page.value, t1Size.value, t1List.value.length));
const t2Pagination = computed(() => makePagination(t2Page.value, t2Size.value, t2Filtered.value.length));
/* ───── 行内操作：查看 / 再次发送 / 关闭 / 上线发布 / 审核 均与原型一致 ───── */
const dialogs = ref<InstanceType<typeof T1Dialogs>>();
const toDetail = (kind: 't1' | 't2', id: string, act?: string) =>
  router.push({ path: `/demand/${kind}/${encodeURIComponent(id)}`, query: act ? { act } : undefined });
const goDemand = (tab: 't1' | 't2') => router.push({ path: '/demand', query: { tab } });
/** 总部角色：待确认 / 延期待确认可再次发送或关闭 */
const canResend = (f: T1Row) => isHq.value && ['pending', 'extended'].includes(f.status);
const canPublish = (f: T1Row) => session.role === 'ops' && f.status === 'confirmed';
/** 总部运营人在「待运营确认」阶段行内提供「审核」入口 */
const canAudit = (f: T2Row) => session.role === 'ops' && f.status === 'wait';
const onT1PageChange = (p: number) => (t1Page.value = p);
const onT1SizeChange = (n: number) => {
  t1Size.value = n;
  t1Page.value = 1;
};
const onT2PageChange = (p: number) => (t2Page.value = p);
const onT2SizeChange = (n: number) => {
  t2Size.value = n;
  t2Page.value = 1;
};
const onCreate = () => router.push(session.role === 'regional' ? '/demand/new-regional' : '/demand/new-global');

/* ───── 提交全球派发后的「发送确认」 ───── */
const sendVisible = ref(false);
onMounted(() => {
  if (sendResult.value) sendVisible.value = true;
  if (sendResult.value) {
    t1Filter.value = '';
    t1Page.value = 1;
  }
});
const closeSend = () => {
  sendVisible.value = false;
  sendResult.value = null;
};
const confirmSend = () => {
  closeSend();
  Message.success(t('已确认群发成功，可在全球需求工作台查看子表单'));
};
</script>

<template>
  <div class="wb">
    <div class="wb__head">
      <div class="wb__head-left">
        <h1 class="wb__title">{{ t('工作台') }}</h1>
        <a-tag class="wb__view">{{ t('当前视角：{role}', { role: viewLabel }) }}</a-tag>
      </div>
      <a-button v-if="canCreate" type="primary" @click="onCreate">
        <template #icon><IconPlus /></template>
        {{ t('新建需求') }}
      </a-button>
    </div>

    <div class="wb__body">
      <div class="wb__main">
        <!-- 当地需求工作台（区域提交） -->
        <section class="wb__section" :aria-label="t('当地需求工作台')">
          <div class="wb__section-head">
            <h2 class="wb__section-title">
              {{ t('当地需求工作台') }} <span class="wb__count">{{ t2Count }}</span>
            </h2>
            <div class="wb__extra">
              <a-select v-model="t2Filter" size="small" class="wb__filter" :style="{ width: isEn() ? '210px' : '120px' }" :placeholder="t('全部状态')">
                <a-option value="">{{ t('全部状态') }}</a-option>
                <a-option v-for="l in t2Options" :key="l" :value="l">{{ t(l) }}</a-option>
              </a-select>
              <a-button size="small" @click="goDemand('t2')">{{ t('查看全部区域提交需求') }}</a-button>
              <a-button type="text" size="small" :aria-label="t('刷新')" @click="reload()">
                <template #icon><IconRefresh /></template>
              </a-button>
            </div>
          </div>
          <a-table
            :columns="t2Columns"
            :data="t2Filtered"
            :loading="loading"
            :pagination="t2Pagination"
            :bordered="{ wrapper: true, cell: false }"
            row-key="id"
            :scroll="{ x: 780 }"
            @page-change="onT2PageChange"
            @page-size-change="onT2SizeChange"
          >
            <template #status="{ record }">
              <StatusTag :label="T2_STATUS[record.status].label" />
            </template>
            <template #name="{ record }">
              <div class="cell">
                <span class="cell__title">{{ t(record.name) }}</span>
                <span class="cell__sub">{{ record.id }} · {{ t(t2CountryName(record)) }}</span>
              </div>
            </template>
            <template #manager="{ record }">{{ t(record.manager) }}</template>
            <template #opsName="{ record }">{{ t(record.opsName) }}</template>
            <template #ops="{ record }">
              <div class="ops">
                <a-link @click="toDetail('t2', record.id)">{{ t('查看') }}</a-link>
                <a-link v-if="canAudit(record)" @click="toDetail('t2', record.id)">{{ t('审核') }}</a-link>
              </div>
            </template>
            <template #empty>
              <a-empty :description="t('暂无区域提交需求')" />
            </template>
          </a-table>
        </section>

        <!-- 全球需求工作台（全球派发） -->
        <section class="wb__section" :aria-label="t('全球需求工作台')">
          <div class="wb__section-head">
            <h2 class="wb__section-title">
              {{ t('全球需求工作台') }} <span class="wb__count">{{ t1Count }}</span>
            </h2>
            <div class="wb__extra">
              <a-select v-model="t1Filter" size="small" class="wb__filter" :style="{ width: isEn() ? '210px' : '120px' }" :placeholder="t('全部状态')">
                <a-option value="">{{ t('全部状态') }}</a-option>
                <a-option v-for="l in t1Options" :key="l" :value="l">{{ t(l) }}</a-option>
              </a-select>
              <a-button size="small" @click="goDemand('t1')">{{ t('查看全部全球派发需求') }}</a-button>
              <a-button type="text" size="small" :aria-label="t('刷新')" @click="reload()">
                <template #icon><IconRefresh /></template>
              </a-button>
            </div>
          </div>
          <a-table
            :columns="t1Columns"
            :data="t1List"
            :loading="loading"
            :pagination="t1Pagination"
            :bordered="{ wrapper: true, cell: false }"
            row-key="id"
            :scroll="{ x: 1140 }"
            @page-change="onT1PageChange"
            @page-size-change="onT1SizeChange"
          >
            <template #status="{ record }">
              <StatusTag :label="T1_STATUS[record.status].label" />
            </template>
            <template #name="{ record }">
              <div class="cell">
                <span class="cell__title">{{ t(record.name) }}</span>
                <span class="cell__sub">{{ record.id }}</span>
              </div>
            </template>
            <template #types="{ record }">{{ tJoin(record.types) }}</template>
            <template #manager="{ record }">{{ tList(t1Managers(record)) }}</template>
            <template #deadline="{ record }">
              <div class="cell">
                <span>{{ record.deadline }}</span>
                <span v-if="record.extendDeadline" class="cell__sub">{{ t('延期至 {d}', { d: record.extendDeadline }) }}</span>
              </div>
            </template>
            <template #launch="{ record }">{{ t('{a} 至 {b}', { a: record.launchStart, b: record.launchEnd }) }}</template>
            <template #online="{ record }">
              <span v-if="record.onlineDate">{{ record.onlineDate }}</span>
              <span v-else class="muted">—</span>
            </template>
            <template #ops="{ record }">
              <div class="ops">
                <a-link @click="toDetail('t1', record.id)">{{ t('查看') }}</a-link>
                <template v-if="canResend(record)">
                  <a-link @click="dialogs?.openResend(record.id)">{{ t('再次发送') }}</a-link>
                  <a-link @click="dialogs?.openClose(record.id)">{{ t('关闭') }}</a-link>
                </template>
                <a-link v-else-if="canPublish(record)" @click="toDetail('t1', record.id, 'pub')">{{ t('上线发布') }}</a-link>
              </div>
            </template>
            <template #empty>
              <a-empty :description="t('暂无全球派发需求')" />
            </template>
          </a-table>
        </section>
      </div>

      <!-- 最新动态消息 -->
      <aside class="wb__rail" :aria-label="t('最新动态消息')">
        <div class="wb__rail-head">
          <h2 class="wb__rail-title">{{ t('最新动态消息') }}</h2>
          <a-link @click="Message.info(t('原型演示：消息中心'))">{{ t('查看全部消息') }}</a-link>
        </div>
        <ul v-if="MESSAGES.length" class="rail-list">
          <li v-for="(m, i) in MESSAGES" :key="i" class="rail-item">
            <img class="rail-item__avatar" :src="AVATARS[i % AVATARS.length]" alt="" />
            <div class="rail-item__body">
              <div class="rail-item__text">{{ t(m.text) }}</div>
              <div class="rail-item__time">{{ m.time }}</div>
            </div>
          </li>
        </ul>
        <a-empty v-else :description="t('暂无数据')" />
      </aside>
    </div>

    <T1Dialogs ref="dialogs" />

    <a-modal
      v-model:visible="sendVisible"
      :title="t('发送确认')"
      title-align="start"
      modal-class="pg-modal"
      :width="520"
      :mask-closable="false"
      @cancel="closeSend"
      @ok="confirmSend"
    >
      <div v-if="sendResult.value" class="send">
        <div class="send__summary">
          <div class="send__label">{{ t('需求编号') }}</div>
          <div class="send__id">{{ sendResult.value.parentId }}</div>
          <div class="send__row"><span>{{ t('子单序号') }}</span><b>{{ t('{seq}（{n} 张）', { seq: sendResult.value.seqText, n: sendResult.value.groups }) }}</b></div>
          <div class="send__row"><span>{{ t('覆盖范围') }}</span><b>{{ t('{c} 个国家 · {p} 位区域负责人', { c: sendResult.value.countries, p: sendResult.value.groups }) }}</b></div>
        </div>
        <ol class="send__steps">
          <li><b>{{ t('拆分生成子单') }}</b>{{ t('按区域负责人拆分，首张子单与主单同号，一位负责人一张子单，覆盖其对接的全部国家') }}</li>
          <li><b>{{ t('群发通知') }}</b>{{ t('子单同步发送至 {n} 位区域负责人邮箱，接收后状态进入「待确认」', { n: sendResult.value.groups }) }}</li>
          <li><b>{{ t('区域确认') }}</b>{{ t('各区域在「当地需求工作台」确认素材与排期，确认后进入上线流程，适配情况在「全球需求工作台」汇总') }}</li>
        </ol>
        <div class="send__note">{{ t('主单编号固定为 GD-GLOBAL-序号，且与首张子单共用同一序号，其余子单依次递增；多国写作 GD-US|CA|MX-045。') }}</div>
      </div>
    </a-modal>
  </div>
</template>

<style scoped>
/* 操作列：按钮在列内自动换行，最大内容宽度 = 操作列最宽 200px - 左右内边距 32px */
.ops {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  max-width: 168px;
}
.send__summary {
  padding: 12px 16px;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-medium);
}
.send__label {
  font-size: 12px;
  color: var(--color-text-3);
}
.send__id {
  margin: 2px 0 8px;
  font-size: 20px;
  font-weight: 600;
  color: rgb(var(--primary-6));
}
.send__row {
  display: flex;
  gap: 12px;
  font-size: 13px;
  line-height: 24px;
}
.send__row span {
  width: 64px;
  color: var(--color-text-3);
}
.send__steps {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-left: 20px;
  margin: 16px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--color-text-2);
}
.send__steps b {
  display: block;
  color: var(--color-text-1);
}
.send__note {
  margin-top: 16px;
  font-size: 12px;
  line-height: 20px;
  color: var(--color-text-3);
}
.wb {
  min-height: 100%;
  background: var(--color-bg-1);
}
.wb__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--color-border-2);
}
.wb__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  color: var(--color-text-1);
}
.wb__head-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
/* 主题色 tag：浅主色底 + 主色字（用 token，不写死色值） */
.wb__view {
  color: rgb(var(--primary-6));
  background-color: rgb(var(--primary-1));
  border-color: transparent;
}
.wb__body {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  padding: 24px 16px;
}
.wb__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 32px;
  min-width: 0;
}
.wb__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.wb__section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.wb__count {
  margin-left: 8px;
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-3);
}
.wb__extra {
  display: flex;
  flex-shrink: 0;
  white-space: nowrap;
  align-items: center;
  gap: 12px;
}
.wb__filter {
  width: 120px;
}
.cell {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.cell__title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cell__sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--color-text-3);
}
.muted {
  color: var(--color-text-3);
}

/* 右栏 */
.wb__rail {
  flex-shrink: 0;
  width: 260px;
  height: 720px;
  padding: 0;
  overflow: hidden;
  background: var(--color-fill-1);
  border-radius: var(--border-radius-large);
}
.wb__rail-head :deep(.arco-link) {
  flex-shrink: 0;
  white-space: nowrap;
}
.wb__rail-head {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 12px;
}
.wb__rail-title {
  white-space: nowrap;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-1);
}
.wb__rail :deep(.arco-empty) {
  padding-top: 160px;
}
.rail-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 672px;
  padding: 8px 16px;
  margin: 0;
  overflow-y: auto;
  list-style: none;
}
.rail-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border-2);
}
.rail-item__avatar {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  object-fit: cover;
  border-radius: var(--border-radius-large);
}
.rail-item__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.rail-item__text {
  font-size: 14px;
  line-height: 22px;
  color: var(--color-text-1);
}
.rail-item__time {
  font-size: 12px;
  line-height: 20px;
  color: var(--color-text-3);
}

@media (max-width: 1279px) {
  .wb__body {
    flex-direction: column;
  }
  .wb__main,
  .wb__rail {
    width: 100%;
  }
  .wb__rail {
    height: auto;
  }
}
</style>
