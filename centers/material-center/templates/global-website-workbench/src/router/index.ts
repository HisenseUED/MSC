import { createRouter, createWebHashHistory, createWebHistory, type RouteRecordRaw } from 'vue-router';

// 本期做：全球官网工作台、需求管理、数据看板（含需求详情 / 新建需求）；其余菜单统一进入「保持原样」占位页。
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/AppShell.vue'),
    redirect: '/workbench',
    children: [
      { path: 'workbench', name: 'workbench', component: () => import('@/pages/Workbench/index.vue'), meta: { title: '全球官网工作台' } },
      { path: 'demand', name: 'demand', component: () => import('@/pages/DemandManage/index.vue'), meta: { title: '全球官网需求管理' } },
      { path: 'dashboard', name: 'dashboard', component: () => import('@/pages/Dashboard/index.vue'), meta: { title: '数据看板' } },
      {
        path: 'demand/t1/:id',
        name: 't1-detail',
        component: () => import('@/pages/T1Detail/index.vue'),
        meta: { title: '需求详情', tabTitle: '需求详情', menu: '/workbench' },
      },
      {
        path: 'demand/t2/:id',
        name: 't2-detail',
        component: () => import('@/pages/T2Detail/index.vue'),
        meta: { title: '需求详情', tabTitle: '需求详情', menu: '/workbench' },
      },
      {
        path: 'demand/new-global',
        name: 'new-global',
        component: () => import('@/pages/NewGlobal/index.vue'),
        meta: { title: '新建需求 - 全球派发', tabTitle: '新建需求-全球派发', menu: '/workbench' },
      },
      {
        path: 'demand/new-regional',
        name: 'new-regional',
        component: () => import('@/pages/NewRegional/index.vue'),
        meta: { title: '新建需求 - 区域提交', tabTitle: '新建需求-区域提交', menu: '/workbench' },
      },
      { path: 'p/:key', name: 'placeholder', component: () => import('@/pages/Placeholder/index.vue'), meta: { title: '保持原样' } },
    ],
  },
];

const useHistory = import.meta.env.VITE_ROUTER_MODE === 'history';
const router = createRouter({
  history: useHistory ? createWebHistory() : createWebHashHistory(),
  routes,
});
export default router;
