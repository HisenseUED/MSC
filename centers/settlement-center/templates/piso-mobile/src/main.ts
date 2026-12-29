import { createApp } from 'vue';
import Vant from 'vant';
import 'vant/lib/index.css';
// token 必须在 Vant 样式之后引入，才能覆盖 --van-* 默认值
import './styles/tokens.css';
import './styles/base.css';
import './styles/vant-overrides.css';
import App from './App.vue';
import router from './router';

createApp(App).use(Vant).use(router).mount('#app');
