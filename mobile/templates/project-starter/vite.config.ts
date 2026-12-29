import { fileURLToPath, URL } from 'node:url';
import { createRequire } from 'node:module';
import { defineConfig, loadEnv, type PluginOption } from 'vite';
import vue from '@vitejs/plugin-vue';

// 相对 base：产物可直接放进任意子路径；路由用 hash 模式配合。
// 部署模式由 .env.<mode> 驱动：
//   npm run build        默认：相对 base + 正常分包
//   npm run build:embed  嵌入式 / 交付 HTML：全部内联为单个 index.html，双击即可打开
const require = createRequire(import.meta.url);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isEmbed = env.VITE_BUILD_TARGET === 'embed';
  const plugins: PluginOption[] = [vue()];
  if (isEmbed) {
    const { viteSingleFile } = require('vite-plugin-singlefile');
    plugins.push(viteSingleFile());
  }
  return {
    base: './',
    plugins,
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    build: {
      ...(isEmbed ? { cssCodeSplit: false, assetsInlineLimit: 100_000_000 } : {}),
      rollupOptions: {
        output: {
          // 嵌入式：合并动态 import 的 chunk，file:// / iframe 下不会因 chunk 加载失败白屏
          ...(isEmbed ? { inlineDynamicImports: true } : {}),
        },
      },
    },
  };
});
