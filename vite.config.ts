import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    // 远程/托管环境可设置 DISABLE_HMR=true 关闭 HMR，减少频繁热更新
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
