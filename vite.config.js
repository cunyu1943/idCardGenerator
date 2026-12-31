import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 使用相对 base，构建产物可直接部署到 GitHub Pages 的任意仓库子路径
export default defineConfig({
  base: './',
  plugins: [vue()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1600,
  },
  server: {
    host: true,
    port: 5173,
  },
})
