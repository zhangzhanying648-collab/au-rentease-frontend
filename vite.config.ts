import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import tailwindcss from '@tailwindcss/vite' // 🌟 1. 引入 v4 插件

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(),
    tailwindcss(), // 🌟 2. 把插件注入到 Vite 引擎中
  ],
  resolve: {
    alias: {
      // 大厂标配：配置路径别名 @，这样后续写 import 时可以用 @/components/... 告别 ../../../ 的地狱死循环
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000, // 锁死前端本地开发端口为 3000（对应 Java 跨域白名单）
    proxy: {
      // 核心代理机制：当前端发起以 /api 开头的请求时，Vite 自动帮我们转发给运行在 Docker 或本地的 Java 后端
      '/api': {
        target: 'http://localhost:8080', // 对应你的 Spring Boot 后端地址
        changeOrigin: true,
        // rewrite: (path) => path.replace(/^\/api/, ''), // 去掉请求路径中的 /api 前缀，完美契合后端 Controller 的配置
      },
    },
  },
})