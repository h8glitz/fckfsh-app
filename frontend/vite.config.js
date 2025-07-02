import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { fileURLToPath } from 'url'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  // Загружаем переменные окружения для текущего режима
  const env = loadEnv(mode, process.cwd(), '')
  const isProd = mode === 'production';
  // Используем значение только из .env без запасного варианта
  const domain = env.VITE_DOMAIN || env.VITE_API_BASE_URL?.replace(/^https?:\/\//, '')
  
  return {
    plugins: [react()],
    base: './', // Использовать относительные пути для ресурсов
    server: {
      host: true,
      allowedHosts: [domain, `www.${domain}`],
      proxy: !isProd ? {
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
      } : undefined,
    },
    build: {
      outDir: 'dist',
      sourcemap: !isProd,
      minify: isProd ? 'esbuild' : false,
      rollupOptions: {
        output: {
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
    define: {
      // Делаем доступными пользовательские переменные окружения в клиентском коде
      'import.meta.env.IS_PROD': JSON.stringify(isProd),
      // Добавляем доменное имя для использования в коде
      'import.meta.env.DOMAIN': JSON.stringify(domain),
    },
  }
})
