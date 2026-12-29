import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteRecordRaw,
} from 'vue-router';

// ⚑ 生成层级约定（重要）
// 全局 Layout 是稳定骨架（基于 Pangea 设计稿标准化实现）。所有「具体页面」都作为
// GlobalLayout 路由的【子路由】渲染在其 <router-view /> 中。
//
// 生成一个新页面 = 两步：
//   1. 在 src/pages/<PageName>/index.vue 新建页面组件；
//   2. 在下方 children 数组中追加一条子路由；
//   3. （可选）在 GlobalLayout.vue 的 menuItems 中追加对应菜单项。
// 不要重写/替换 GlobalLayout（除非明确被要求）。
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/GlobalLayout.vue'),
    children: [
      { path: '', redirect: '/aftersale' },
      {
        path: 'aftersale',
        name: 'aftersale',
        component: () => import('@/pages/AfterSaleList/index.vue'),
        meta: { title: '平台售后订单' },
      },
      {
        path: 'exception',
        name: 'exception',
        component: () => import('@/pages/ExceptionList/index.vue'),
        meta: { title: '订单接入异常' },
      },
      {
        path: 'aftersale-detail/:id',
        name: 'aftersale-detail',
        component: () => import('@/pages/AfterSaleDetail/index.vue'),
        meta: { title: '售后详情' },
      },
      {
        path: 'retail-detail',
        name: 'retail-detail',
        component: () => import('@/pages/RetailOrderDetail/index.vue'),
        meta: { title: '零售订单详情' },
      },
      // 👇 新页面在此追加为子路由
    ],
  },
];

// 路由模式由构建配置决定（.env / .env.<mode>，见 references/overview/deployment.md）：
// - 默认 hash：不需要服务端 SPA fallback，任意静态托管 / 子路径 / iframe 都能直接跑
// - history：URL 无 #，但**要求服务端把未匹配路由回退到 index.html**（npm run build:history）
// 注意：页面组件保持 () => import(...) 懒加载即可——嵌入式单文件构建会用
// inlineDynamicImports 把所有 chunk 合并进单文件，不存在 chunk 路径解析问题。
const useHistory = import.meta.env.VITE_ROUTER_MODE === 'history';

const router = createRouter({
  history: useHistory ? createWebHistory() : createWebHashHistory(),
  routes,
});

export default router;
