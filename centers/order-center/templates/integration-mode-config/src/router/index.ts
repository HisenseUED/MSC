import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteRecordRaw,
} from 'vue-router';

// 全局 Layout 是稳定骨架；具体页面作为其子路由渲染在 <router-view /> 中。
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/GlobalLayout.vue'),
    children: [
      {
        path: '',
        name: 'integration-config',
        component: () => import('@/pages/IntegrationConfig/index.vue'),
        meta: { title: '集成模式配置' },
      },
      {
        path: 'integration-mode',
        name: 'integration-mode',
        component: () => import('@/pages/IntegrationMode/index.vue'),
        meta: { title: '集成模式管理' },
      },
      {
        path: 'integration-mode/create',
        name: 'integration-mode-create',
        component: () => import('@/pages/IntegrationModeForm/index.vue'),
        meta: { title: '新建集成模式' },
      },
      {
        path: 'integration-mode/edit/:id',
        name: 'integration-mode-edit',
        component: () => import('@/pages/IntegrationModeForm/index.vue'),
        meta: { title: '编辑集成模式' },
      },
      {
        path: 'integration-mode/detail/:id',
        name: 'integration-mode-detail',
        component: () => import('@/pages/IntegrationModeDetail/index.vue'),
        meta: { title: '集成模式详情' },
      },
    ],
  },
];

const useHistory = import.meta.env.VITE_ROUTER_MODE === 'history';

const router = createRouter({
  history: useHistory ? createWebHistory() : createWebHashHistory(),
  routes,
});

export default router;
