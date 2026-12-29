import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  { path: '/', component: () => import('@/pages/Entry/index.vue'), meta: { title: 'PISO 资金返利在线' } },

  // —— 分销商 ——
  { path: '/fund', component: () => import('@/pages/Fund/index.vue') },
  { path: '/fund/wallet/:accountId/:type', component: () => import('@/pages/Fund/WalletDetail.vue') },
  { path: '/fund/transactions/:accountId', component: () => import('@/pages/Fund/Transactions.vue') },
  { path: '/repay/:accountId', component: () => import('@/pages/Repay/index.vue') },
  { path: '/cashier/:orderId', component: () => import('@/pages/Cashier/index.vue') },
  { path: '/cashier/:orderId/qrcode', component: () => import('@/pages/Cashier/QrCode.vue') },
  { path: '/repay-result/:orderId', component: () => import('@/pages/Repay/Result.vue') },

  // —— 运营商 ——
  { path: '/credit', component: () => import('@/pages/Credit/index.vue') },
  { path: '/credit/edit/:id?', component: () => import('@/pages/Credit/Edit.vue') },
  { path: '/credit/logs/:id', component: () => import('@/pages/Credit/Logs.vue') },
  { path: '/merchant', component: () => import('@/pages/Merchant/index.vue') },
  { path: '/posting', component: () => import('@/pages/Posting/index.vue') },
  { path: '/transfer', component: () => import('@/pages/Transfer/index.vue') },
  { path: '/transfer/:merchantId', component: () => import('@/pages/Transfer/Form.vue') },
  { path: '/refund', component: () => import('@/pages/Refund/index.vue') },
  { path: '/refund/:merchantId', component: () => import('@/pages/Refund/Form.vue') },
  { path: '/ledger', component: () => import('@/pages/Ledger/index.vue') },

  { path: '/:pathMatch(.*)*', redirect: '/' },
];

export default createRouter({
  history: createWebHashHistory(),
  routes,
});
