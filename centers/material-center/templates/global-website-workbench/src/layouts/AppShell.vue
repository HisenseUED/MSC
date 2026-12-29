<script setup lang="ts">
import { locale, setLocale, t, type Locale } from '@/i18n';
/**
 * 素材中心整页外壳（样式参考 Figma「营销技术云平台_素材中心 · 管理中心_工作台」）
 * 结构：Header 48 + [左菜单 200 | 页签栏 + 内容区]
 * 选中态统一 primary；菜单数据取自《海外官网.html》原型侧栏。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IconGeneral, IconHisense } from '@arco-iconbox/vue-pangea-mobile';
import { IconSearch, IconNotification, IconClose, IconHome, IconDown, IconUp, IconRight, IconCheck, IconLanguage } from '@arco-design/web-vue/es/icon';
import { APP_NAME } from '@/config/app';
import { session } from '@/store/session';
import { PLACEHOLDERS } from '@/config/placeholders';
import { MANAGERS, ROLE_META, type RoleKey } from '@/data/mock';
import { Message } from '@arco-design/web-vue';

interface MenuLeaf {
  title: string;
  path: string;
}
/** 可展开的二级菜单（如「需求管理」下有 3 个页面） */
interface MenuSub {
  key: string;
  title: string;
  children: MenuLeaf[];
}
type MenuNode = MenuLeaf | MenuSub;
interface MenuGroup {
  key: string;
  title: string;
  children: MenuNode[];
}
const isSub = (n: MenuNode): n is MenuSub => 'children' in n;

const ph = (key: string): MenuLeaf => ({ title: PLACEHOLDERS[key].title, path: `/p/${key}` });

// 菜单取自《海外官网.html》侧栏；「需求管理」下有 3 个页面：海外官网需求列表（本原型做的页面）、国际营销需求列表、中国区需求列表
const groups: MenuGroup[] = [
  {
    key: 'manage',
    title: '管理中心',
    children: [
      ph('intl'),
      { title: '全球官网工作台', path: '/workbench' },
      ph('cn'),
      {
        key: 'req',
        title: '需求管理',
        children: [{ title: '海外官网需求列表', path: '/demand' }, ph('intlReq'), ph('cnReq')],
      },
      { title: '数据看板', path: '/dashboard' },
      ph('product'),
    ],
  },
  {
    key: 'content',
    title: '内容管理',
    children: [ph('library'), ph('folder')],
  },
];

const router = useRouter();
const route = useRoute();

/* ───── 菜单展开 ───── */
const openKeys = ref<string[]>(['manage']);
const toggleGroup = (key: string) => {
  const i = openKeys.value.indexOf(key);
  if (i >= 0) openKeys.value.splice(i, 1);
  else openKeys.value.push(key);
};

/* 二级菜单以右侧浮层展开（与平台其它页面一致）：点击 / 悬停展开，点空白或切换路由收起 */
const flyKey = ref('');
const flySub = computed(() => {
  for (const g of groups) for (const n of g.children) if (isSub(n) && n.key === flyKey.value) return n;
  return null;
});
const toggleFly = (key: string) => {
  flyKey.value = flyKey.value === key ? '' : key;
};
const closeFly = () => {
  flyKey.value = '';
};
onMounted(() => document.addEventListener('click', closeFly));
onBeforeUnmount(() => document.removeEventListener('click', closeFly));
watch(
  () => route.fullPath,
  closeFly,
);

/* ───── 页签 ───── */
interface TabItem {
  path: string;
  title: string;
}
const norm = (p: string) => decodeURIComponent(p);
const leavesOf = (g: MenuGroup): MenuLeaf[] => g.children.flatMap((n) => (isSub(n) ? n.children : [n]));
const allLeaves = groups.flatMap(leavesOf);
const tabs = reactive<TabItem[]>([]);
watch(
  () => route.fullPath,
  () => {
    const p = route.path;
    const leaf = allLeaves.find((c) => norm(c.path) === norm(p));
    const base = (route.meta.tabTitle as string | undefined) ?? leaf?.title;
    if (!base) return;
    // 详情页带上需求编号，避免多个页签同名
    const title = route.params.id ? `${base} · ${String(route.params.id)}` : base;
    if (!tabs.some((t) => norm(t.path) === norm(p))) tabs.push({ path: p, title });
    const menuPath = (route.meta.menu as string | undefined) ?? p;
    const g = groups.find((x) => leavesOf(x).some((c) => norm(c.path) === norm(menuPath)));
    if (g && !openKeys.value.includes(g.key)) openKeys.value.push(g.key);
  },
  { immediate: true },
);
// 页签栏不显示滚动条：滚轮（纵向）直接带动横向滚动，激活的页签自动滚入可视区
const tabsEl = ref<HTMLElement | null>(null);
const onTabsWheel = (e: WheelEvent) => {
  const el = tabsEl.value;
  if (!el || el.scrollWidth <= el.clientWidth || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  e.preventDefault();
  el.scrollLeft += e.deltaY;
};
watch(
  () => route.fullPath,
  () => nextTick(() => tabsEl.value?.querySelector('.tab.is-active')?.scrollIntoView({ inline: 'nearest', block: 'nearest' })),
);
const isActive = (path: string) => norm(route.path) === norm(path);
// 菜单高亮：表单 / 详情页等子页面沿用所属菜单（meta.menu）
const isMenuActive = (path: string) => norm((route.meta.menu as string | undefined) ?? route.path) === norm(path);
const goTab = (path: string) => router.push(path);
const closeTab = (path: string) => {
  const i = tabs.findIndex((t) => norm(t.path) === norm(path));
  if (i < 0) return;
  const wasActive = isActive(path);
  tabs.splice(i, 1);
  if (wasActive) router.push(tabs[Math.max(0, i - 1)]?.path ?? '/workbench');
  if (!tabs.length) router.push('/workbench');
};

/* ───── 角色切换（原型：右上角组织菜单） ───── */
const roleOrder: RoleKey[] = ['initiator', 'owner', 'ops', 'regional'];
const roleVisible = ref(false);
const avatarText = computed(() => t(ROLE_META[session.role].avatar));
const roleLabel = computed(() =>
  session.role === 'regional' ? t('{m} · 区域负责人', { m: t(session.manager) }) : t(ROLE_META[session.role].title),
);
const switchRole = (r: RoleKey) => {
  session.role = r;
  if (r !== 'regional') roleVisible.value = false;
  // 原型：切换角色后回到工作台，避免停留在当前角色看不到的详情页
  router.push('/workbench');
  Message.info(t('已切换为「{role}」视角', { role: t(ROLE_META[r].title) }));
};
/* ───── 语言切换（中文 / English） ───── */
const LANGS: { value: Locale; label: string }[] = [
  { value: 'zh', label: '中文' },
  { value: 'en', label: 'English' },
];
const langLabel = computed(() => LANGS.find((l) => l.value === locale.value)?.label ?? '中文');
const onLang = (v: unknown) => setLocale(v === 'en' ? 'en' : 'zh');
const onManagerChange = (v: unknown) => {
  session.manager = String(v);
};
</script>

<template>
  <div class="shell">
    <!-- Header -->
    <header class="shell__header">
      <div class="shell__header-left">
        <div class="shell__app-trigger" :aria-label="t('应用切换')" role="button" tabindex="0">
          <IconGeneral style="font-size: 20px; color: var(--color-text-2)" />
        </div>
        <div class="shell__brand">
          <IconHisense class="shell__brand-logo" />
          <span class="shell__brand-name">{{ t(APP_NAME) }}</span>
        </div>
      </div>
      <div class="shell__header-right">
        <a-input class="shell__search" :placeholder="t('搜索')" allow-clear>
          <template #suffix><IconSearch /></template>
        </a-input>
        <a-badge :count="1" dot>
          <button class="shell__icon-btn" type="button" :aria-label="t('通知')" @click="Message.info(t('原型演示：通知'))">
            <IconNotification />
          </button>
        </a-badge>
        <a-dropdown trigger="click" position="br" @select="onLang">
          <button class="shell__lang" type="button" :aria-label="t('切换语言')">
            <IconLanguage />
            <span>{{ langLabel }}</span>
            <IconDown class="shell__lang-caret" />
          </button>
          <template #content>
            <a-doption v-for="l in LANGS" :key="l.value" :value="l.value" :class="{ 'is-current': l.value === locale }">
              <span class="lang-opt">{{ l.label }}<IconCheck v-if="l.value === locale" class="lang-opt__check" /></span>
            </a-doption>
          </template>
        </a-dropdown>
        <a-popover v-model:popup-visible="roleVisible" trigger="click" position="br" :content-style="{ padding: 0 }">
          <button class="shell__avatar" type="button" :aria-label="t('切换角色，当前：{role}', { role: roleLabel })">
            {{ avatarText }}
          </button>
          <template #content>
            <div class="role-menu">
              <div class="role-menu__org">{{ t(ROLE_META[session.role].name) }}</div>
              <div class="role-menu__title">{{ t('切换角色') }}</div>
              <button
                v-for="r in roleOrder"
                :key="r"
                class="role-menu__item"
                :class="{ 'is-active': session.role === r }"
                type="button"
                @click="switchRole(r)"
              >
                <span>
                  <span class="role-menu__name">{{ t(ROLE_META[r].title) }}</span>
                  <span class="role-menu__desc">{{ t(ROLE_META[r].desc) }}</span>
                </span>
                <IconCheck v-if="session.role === r" class="role-menu__check" />
              </button>
              <div v-if="session.role === 'regional'" class="role-menu__manager">
                <div class="role-menu__title">{{ t('当前区域负责人') }}</div>
                <a-select :model-value="session.manager" size="small" @change="onManagerChange">
                  <a-option v-for="m in MANAGERS" :key="m" :value="m">{{ t(m) }}</a-option>
                </a-select>
              </div>
            </div>
          </template>
        </a-popover>
      </div>
    </header>

    <div class="shell__body">
      <!-- 左菜单 -->
      <aside class="shell__menu">
        <div class="shell__menu-head">
          <span>{{ t('素材中心') }}</span>
          <IconSearch class="shell__menu-search" />
        </div>
        <nav class="shell__menu-list" :aria-label="t('主导航')">
          <div v-for="g in groups" :key="g.key" class="menu-group">
            <button class="menu-group__title" type="button" :aria-expanded="openKeys.includes(g.key)" @click="toggleGroup(g.key)">
              <span>{{ t(g.title) }}</span>
              <component :is="openKeys.includes(g.key) ? IconUp : IconDown" class="menu-group__caret" />
            </button>
            <div v-show="openKeys.includes(g.key)" class="menu-group__children">
              <template v-for="node in g.children" :key="isSub(node) ? node.key : node.path">
                <template v-if="isSub(node)">
                  <button
                    class="menu-sub"
                    :class="{ 'is-open': flyKey === node.key, 'is-current': node.children.some((c) => isMenuActive(c.path)) }"
                    type="button"
                    aria-haspopup="true"
                    :aria-expanded="flyKey === node.key"
                    @click.stop="toggleFly(node.key)"
                  >
                    <span>{{ t(node.title) }}</span>
                    <IconRight class="menu-group__caret" />
                  </button>
                </template>
                <router-link v-else :to="node.path" class="menu-leaf" :class="{ 'is-active': isMenuActive(node.path) }">
                  {{ t(node.title) }}
                </router-link>
              </template>
            </div>
          </div>
        </nav>
      </aside>
      <!-- 二级菜单浮层 -->
      <div v-if="flySub" class="menu-fly" role="menu" @click.stop>
        <router-link
          v-for="c in flySub.children"
          :key="c.path"
          :to="c.path"
          class="menu-leaf menu-fly__item"
          :class="{ 'is-active': isMenuActive(c.path) }"
          role="menuitem"
        >
          {{ t(c.title) }}
        </router-link>
      </div>

      <!-- 页签 + 内容 -->
      <div class="shell__main">
        <div ref="tabsEl" class="shell__tabs" role="tablist" @wheel="onTabsWheel">
          <button class="tab" type="button" @click="goTab('/workbench')">
            <IconHome class="tab__home" />
            <span>{{ t('首页') }}</span>
          </button>
          <div
            v-for="tab in tabs"
            :key="tab.path"
            class="tab"
            :class="{ 'is-active': isActive(tab.path) }"
            role="tab"
            :aria-selected="isActive(tab.path)"
            tabindex="0"
            @click="goTab(tab.path)"
            @keydown.enter="goTab(tab.path)"
          >
            <span>{{ t(tab.title) }}</span>
            <IconClose class="tab__close" :aria-label="t('关闭{title}', { title: t(tab.title) })" @click.stop="closeTab(tab.path)" />
          </div>
        </div>
        <main class="shell__content">
          <router-view />
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  min-width: 1024px;
  overflow: hidden;
  background: var(--color-bg-1);
  color: var(--color-text-1);
}

/* ───── Header ───── */
.shell__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  height: 48px;
  background: var(--color-bg-1);
  border-bottom: 1px solid var(--color-border-2);
}
.shell__header-left {
  display: flex;
  align-items: center;
  height: 100%;
}
.shell__app-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  cursor: pointer;
}
.shell__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 4px;
}
.shell__brand-logo {
  font-size: 108px;
  color: rgb(var(--primary-6));
  display: flex;
  align-items: center;
}
.shell__brand-name {
  font-size: 14px;
  color: var(--color-text-1);
  white-space: nowrap;
}
.shell__header-right {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-right: 16px;
}
.shell__search {
  width: 220px;
  border-radius: var(--border-radius-large);
  background: var(--color-bg-1);
  border: 1px solid var(--color-border-3);
}
.shell__icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: var(--color-text-2);
  background: var(--color-bg-1);
  border: 1px solid var(--color-border-3);
  border-radius: 50%;
  cursor: pointer;
}
.shell__icon-btn:hover {
  border-color: var(--color-border-4);
}
.shell__lang {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  font-size: 13px;
  color: var(--color-text-1);
  background: var(--color-bg-1);
  border: 1px solid var(--color-border-3);
  border-radius: var(--border-radius-large);
  cursor: pointer;
}
.shell__lang:hover {
  border-color: var(--color-border-4);
}
.shell__lang-caret {
  font-size: 10px;
  color: var(--color-text-3);
}
.shell__avatar {
  width: 32px;
  height: 32px;
  padding: 0;
  font-size: 14px;
  color: rgb(var(--primary-6));
  background: rgb(var(--primary-1));
  border: 1px solid rgb(var(--primary-3));
  border-radius: 50%;
  cursor: pointer;
}

/* ───── Body ───── */
.shell__body {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
}

/* ───── 左菜单 ───── */
.shell__menu {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 200px;
  padding: 0 8px;
  background: var(--color-fill-2);
  overflow-y: auto;
}
.shell__menu-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-1);
}
.shell__menu-search {
  font-size: 12px;
  color: var(--color-text-3);
}
.menu-group__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 36px;
  padding: 0 8px;
  font-size: 13px;
  color: var(--color-text-1);
  background: transparent;
  border: 0;
  border-radius: var(--border-radius-medium);
  cursor: pointer;
}
.menu-group__title:hover {
  background: var(--color-fill-3);
}
.menu-group__caret {
  font-size: 10px;
  color: var(--color-text-3);
}
.menu-group__children {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 6px;
}
.menu-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 28px;
  padding: 4px 8px 4px 28px;
  font-size: 12px;
  line-height: 18px;
  color: var(--color-text-2);
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: var(--border-radius-medium);
  cursor: pointer;
}
.menu-sub:hover,
.menu-sub.is-open {
  background: var(--color-fill-3);
}
.menu-sub.is-current {
  color: rgb(var(--primary-6));
}
.menu-fly {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 200px;
  z-index: 20;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 180px;
  padding: 12px 8px;
  background: var(--color-bg-1);
  border-right: 1px solid var(--color-border-2);
  box-shadow: 4px 0 12px rgb(0 0 0 / 8%);
}
.menu-fly__item {
  padding-left: 12px;
}
.menu-leaf {
  display: flex;
  align-items: center;
  min-height: 28px;
  padding: 4px 8px 4px 28px;
  font-size: 12px;
  line-height: 18px;
  color: var(--color-text-2);
  text-decoration: none;
  border-radius: var(--border-radius-medium);
}
.menu-leaf:hover {
  background: var(--color-fill-3);
}
.menu-leaf.is-active {
  color: rgb(var(--primary-6));
  font-weight: 500;
  background: rgb(var(--primary-1));
}

/* ───── 页签栏 ───── */
.shell__main {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  background: var(--color-bg-1);
}
.shell__tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  height: 40px;
  padding: 0 16px;
  overflow-x: auto;
  scrollbar-width: none;
}
.shell__tabs::-webkit-scrollbar {
  display: none;
}
.tab {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  height: 24px;
  padding: 0 8px;
  font-size: 12px;
  color: var(--color-text-1);
  white-space: nowrap;
  background: transparent;
  border: 0;
  border-radius: var(--border-radius-medium);
  cursor: pointer;
}
.tab:hover {
  background: var(--color-fill-2);
}
.tab > span {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tab__home {
  font-size: 12px;
}
.tab__close {
  font-size: 12px;
  color: var(--color-text-3);
}
.tab.is-active {
  color: rgb(var(--primary-6));
  background: rgb(var(--primary-1));
}
.tab.is-active .tab__close {
  color: rgb(var(--primary-6));
}

.shell__content {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
</style>

<style>
/* popover 内容被 teleport 到 body，不能用 scoped */
.role-menu {
  width: 260px;
  padding: 8px;
}
.role-menu__org {
  padding: 4px 8px 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-1);
}
.role-menu__title {
  padding: 4px 8px;
  font-size: 12px;
  color: var(--color-text-3);
}
.role-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 6px 8px;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: var(--border-radius-medium);
  cursor: pointer;
}
.role-menu__item:hover {
  background: var(--color-fill-2);
}
.role-menu__item.is-active {
  background: rgb(var(--primary-1));
}
.role-menu__name {
  display: block;
  font-size: 13px;
  color: var(--color-text-1);
}
.role-menu__desc {
  display: block;
  font-size: 12px;
  color: var(--color-text-3);
}
.role-menu__check {
  color: rgb(var(--primary-6));
}
.role-menu__manager {
  padding: 8px 0 4px;
  margin-top: 4px;
  border-top: 1px solid var(--color-border-2);
}
.role-menu__manager .arco-select {
  margin: 4px 8px 0;
  width: calc(100% - 16px);
}
</style>
