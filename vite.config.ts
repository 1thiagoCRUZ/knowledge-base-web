import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// A API é chamada em /backend e o Vite repassa: sem CORS no desenvolvimento.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/backend': {
          target: env.API_URL || 'http://localhost:3000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/backend/, ''),
        },
      },
    },
  }
})
