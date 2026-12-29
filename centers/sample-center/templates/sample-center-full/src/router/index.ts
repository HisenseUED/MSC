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
      {
        path: '',
        name: 'sample-quantity-board',
        component: () => import('@/pages/SampleQuantityBoard/index.vue'),
        meta: { title: '样机数量看板' },
      },
      {
        path: 'overtime-board',
        name: 'overtime-board',
        component: () => import('@/pages/OvertimeBoard/index.vue'),
        meta: { title: '样机任务类型异常超时看板' },
      },
      {
        path: 'abnormal-order-board',
        name: 'abnormal-order-board',
        component: () => import('@/pages/AbnormalOrderBoard/index.vue'),
        meta: { title: '样机异常订单看板' },
      },
      {
        path: 'in-transit-board',
        name: 'in-transit-board',
        component: () => import('@/pages/InTransitBoard/index.vue'),
        meta: { title: '样机在途明细看板' },
      },
      {
        path: 'diff-dashboard-board',
        name: 'diff-dashboard-board',
        component: () => import('@/pages/DiffDashboardBoard/index.vue'),
        meta: { title: '样机盘点差异看板' },
      },
      {
        path: 'diff-analysis-table',
        name: 'diff-analysis-table',
        component: () => import('@/pages/DiffAnalysisTable/index.vue'),
        meta: { title: '盘点差异分析表' },
      },
      {
        path: 'sap-sys-diff-board',
        name: 'sap-sys-diff-board',
        component: () => import('@/pages/SapSysDiffBoard/index.vue'),
        meta: { title: 'SAP及样机系统库存差异看板' },
      },
      {
        path: 'sap-sys-diff-table',
        name: 'sap-sys-diff-table',
        component: () => import('@/pages/SapSysDiffTable/index.vue'),
        meta: { title: 'SAP及样机系统库存差异表' },
      },
      {
        path: 'subscribe',
        name: 'subscribe',
        component: () => import('@/pages/SubscribeTask/index.vue'),
        meta: { title: '自有渠道新品认购' },
      },
      {
        path: 'sample-stat',
        name: 'sample-stat',
        component: () => import('@/pages/SampleStat/index.vue'),
        meta: { title: '上样进度统计' },
      },
      {
        path: 'inventory',
        name: 'inventory',
        component: () => import('@/pages/InventoryTask/index.vue'),
        meta: { title: '自有渠道样机盘点' },
      },
      {
        path: 'quota',
        name: 'quota',
        component: () => import('@/pages/QuotaApply/index.vue'),
        meta: { title: '样机额度申请' },
      },
      {
        path: 'subscribe-approve',
        name: 'subscribe-approve',
        component: () => import('@/pages/SubscribeApprove/index.vue'),
        meta: { title: '认购任务审批' },
      },
      {
        path: 'sale-transfer-approve',
        name: 'sale-transfer-approve',
        component: () => import('@/pages/SaleTransferApprove/index.vue'),
        meta: { title: '转销售审批' },
      },
      {
        path: 'diff-report',
        name: 'diff-report',
        component: () => import('@/pages/DiffReport/index.vue'),
        meta: { title: '盘点差异报表' },
      },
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
