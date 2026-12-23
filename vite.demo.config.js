import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 演示文档站点构建配置：产出纯静态文件到 dist-demo/，与组件库产物 dist/ 分离
export default defineConfig({
  base: './',
  plugins: [vue()],
  build: {
    outDir: 'dist-demo',
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.html',
    },
  },
})
