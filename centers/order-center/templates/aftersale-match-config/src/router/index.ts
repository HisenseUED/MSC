import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteRecordRaw,
} from 'vue-router';

// ⚑ 生成层级约定：所有具体页面都是 GlobalLayout 的子路由，渲染在其 <router-view /> 中。
const placeholder = () => import('@/pages/Placeholder/index.vue');

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/GlobalLayout.vue'),
    redirect: '/match-rule/create',
    children: [
      { path: 'order-manage', name: 'order-manage', component: placeholder, meta: { title: '售后订单管理' } },
      {
        path: 'match-rule',
        name: 'match-rule',
        component: placeholder,
        meta: { title: '零售-售后匹配规则', createPath: '/match-rule/create', createText: '新建匹配配置' },
      },
      {
        path: 'match-rule/create',
        name: 'match-rule-create',
        component: () => import('@/pages/MatchConfigForm/index.vue'),
        meta: { title: '新建匹配配置' },
      },
      { path: 'gift-config', name: 'gift-config', component: placeholder, meta: { title: '零售-赠品订单配置' } },
      { path: 'order-group', name: 'order-group', component: placeholder, meta: { title: '订单组规则' } },
      { path: 'order-chain', name: 'order-chain', component: placeholder, meta: { title: '订单全链路规则' } },
      { path: 'order-trace', name: 'order-trace', component: placeholder, meta: { title: '订单追踪策略' } },
      { path: 'order-exception', name: 'order-exception', component: placeholder, meta: { title: '售后订单异常管理' } },
    ],
  },
];

// 路由模式由构建配置决定（.env / .env.<mode>）：默认 hash；history 需服务端 SPA fallback。
const useHistory = import.meta.env.VITE_ROUTER_MODE === 'history';

const router = createRouter({
  history: useHistory ? createWebHistory() : createWebHashHistory(),
  routes,
});

export default router;
