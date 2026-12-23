import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'NeonDeckUI',
      formats: ['es', 'umd'],
      fileName: (format) =>
        format === 'es' ? 'neon-deck-ui.es.js' : 'neon-deck-ui.umd.cjs',
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: ['vue'],
      output: {
        exports: 'named',
        globals: { vue: 'Vue' },
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'index.css'
          return 'assets/[name][extname]'
        },
      },
    },
    minify: 'esbuild',
    sourcemap: false,
  },
})
