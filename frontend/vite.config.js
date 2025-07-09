import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { fileURLToPath } from 'url'

export default defineConfig(({ mode }) => {
  // Загрузка переменных окружения
  const env = loadEnv(mode, process.cwd())
  
  return {
    plugins: [react()],
    base: './',
    server: {
      host: true,
      origin: env.VITE_ORIGIN || 'http://localhost:5173',
      cors: true,
      allowedHosts: [...(env.VITE_ALLOWED_HOSTS || 'localhost').split(','), 'anime-hub.ru'],
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        },
        '/uploads': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        }
      }
    },
    build: {
      outDir: 'dist',
      sourcemap: true,
      minify: false,
      rollupOptions: {
        output: {
          format: 'esm', // Устанавливаем формат вывода как esm
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})