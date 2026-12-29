<script setup lang="ts">
/**
 * 铺借额度维护 · 列表（运营商视角；模板：卡片列表页）
 * 吸顶：客户名称筛选（下拉内带搜索）；主操作：新建、导出
 */
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from '@/utils/feedback';
import { MAmount, MActionRow, MCard, MEmpty, MFilterBar, MFilterSearchItem, MPage, MTag } from '@/components/msc';
import { currentOperator, customers, nextId, nowText, store } from '@/data/store';
import type { CreditLine } from '@/data/types';
const router = useRouter();
const customer = ref('');
const customerOptions = customers.map((c) => c.name); // 运营商伞下全部分销商
const list = computed(() =>
  store.credits.filter((c) => {
    if (c.operatorCode !== currentOperator.code) return false;
    if (customer.value && c.customerName !== customer.value) return false;
    return true;
  }),
);
const onExport = () => toast.info('导出：Demo 不实现');
// 开启 / 关闭：点击直接切换状态（无二次确认），并写入修改记录
const toggle = (c: CreditLine) => {
  const next = !c.enabled;
  c.enabled = next;
  store.creditLogs.unshift({
    id: nextId('lg'), creditId: c.id, time: nowText(), operator: '张伟（运营商）', action: next ? '开启' : '关闭',
    changes: [{ field: '状态', from: next ? '关闭' : '开启', to: next ? '开启' : '关闭' }],
  });
  toast.success(next ? '已开启' : '已关闭');
};
const onAction = (key: string) => (key === 'new' ? router.push('/credit/edit') : onExport());
</script>

<template>
  <MPage title="铺借额度">
    <template #sticky>
      <MFilterBar>
        <MFilterSearchItem v-model="customer" :options="customerOptions" label="客户名称" all-text="全部客户" search-placeholder="搜索客户名称" />
      </MFilterBar>
    </template>

    <MActionRow
      :actions="[
        { key: 'new', text: '新建', icon: 'plus' },
        { key: 'export', text: '导出', icon: 'export' },
      ]"
      @click="onAction"
    />
    <div class="c-list">
      <MEmpty v-if="!list.length" description="没有符合条件的授信">
        <van-button size="small" type="primary" @click="router.push('/credit/edit')">新建</van-button>
      </MEmpty>
      <MCard v-for="c in list" :key="c.id">
        <!-- Figma 5351:6244：头部（名称 + 组织 | 品类 tag）→ 额度 → 键值 → 按钮 -->
        <template #header>
          <div class="c-head">
            <div class="c-head__left">
              <div class="c-head__title">
                <p class="c-head__name">{{ c.customerName }}</p>
                <MTag :color="c.enabled ? 'success' : 'default'">{{ c.enabled ? '开启' : '关闭' }}</MTag>
                <!-- 品线标签：紧跟状态右侧，尺寸与状态标签一致（12/18，px6 py1） -->
                <MTag v-for="p in c.productLines" :key="p" variant="weak" class="c-line-tag">{{ p }}</MTag>
              </div>
              <p class="c-head__org">所属销售组织 {{ c.salesOrg }}</p>
            </div>
          </div>
        </template>
        <div class="c-body">
          <div class="c-limit">
            <MAmount :value="c.limit" size="lg" tone="danger" />
          </div>
          <div class="c-kv">
            <p><span>额度到期日</span><b>{{ c.dueDate }}</b></p>
            <p><span>创建时间</span><b>{{ c.createdAt }}</b></p>
          </div>
          <div class="c-actions">
            <van-button plain class="m-btn-gray" size="small" @click="router.push(`/credit/logs/${c.id}`)">修改记录</van-button>
            <van-button plain class="m-btn-gray" size="small" @click="toggle(c)">{{ c.enabled ? '关闭' : '开启' }}</van-button>
            <van-button plain type="primary" size="small" @click="router.push(`/credit/edit/${c.id}`)">编辑</van-button>
          </div>
        </div>
      </MCard>
    </div>
  </MPage>
</template>

<style scoped>
.c-head {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  gap: 12px;
}
.c-head__left {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.c-head__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  min-width: 0;
}
.c-head__title .c-head__name {
  max-width: 100%;
}
.c-line-tag.m-tag {
  padding: 1px 6px;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
}
.c-head__name {
  min-width: 0;
  overflow: hidden;
  font-size: var(--m-font-16);
  line-height: var(--m-lh-16);
  font-weight: var(--m-weight-medium);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.c-head__org {
  overflow: hidden;
  font-size: var(--m-font-12);
  line-height: var(--m-lh-12);
  color: var(--m-text-3);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.c-body {
  display: flex;
  flex-direction: column;
}
.c-limit {
  display: flex;
  align-items: flex-start;
  gap: 2px;
  padding-bottom: 8px;
}
.c-kv {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
  font-size: var(--m-font-14);
  line-height: var(--m-lh-14);
}
.c-kv p {
  display: flex;
  flex-wrap: wrap;
  gap: 0 4px;
  min-width: 0;
}
.c-kv span {
  color: var(--m-text-3);
}
.c-kv b {
  font-weight: 400;
  color: var(--m-text-1);
}
.c-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  height: 32px;
}
/* Figma 卡片按钮：0.5 线框，绿框 #22BBB3、灰框 #C9CDD4 + 黑字 */
.c-actions :deep(.van-button) {
  border-width: 0.5px;
}
.c-actions :deep(.van-button--primary) {
  border-color: var(--m-primary);
}
.c-list {
  /* 与上方独立按钮间距 12（区块间距 20 − 8） */
  margin-top: -8px;
  display: flex;
  flex-direction: column;
  gap: var(--m-block-gap);
}
</style>
