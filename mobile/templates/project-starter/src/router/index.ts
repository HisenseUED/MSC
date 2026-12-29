import { createRouter, createWebHashHistory } from 'vue-router';

// Hash 路由：H5 嵌入 APP webview / 静态托管都不需要服务端 fallback
const routes = [
  { path: '/', component: () => import('@/pages/Home/index.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

export default createRouter({
  history: createWebHashHistory(),
  routes,
});
