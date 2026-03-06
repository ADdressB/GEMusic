import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { wrapperEnv } from './build/getEnv'
import { createVitePlugins } from './build/plugins'

export default defineConfig(({ mode }) => {
  const root = process.cwd()
  const env = loadEnv(mode, root)
  const viteEnv = wrapperEnv(env)

  return {
    plugins: createVitePlugins(viteEnv),
    server: {
      port: 3010,
      host: true,
      proxy: {
        '/api/netease': {
          target: 'https://neteasecloudmusicapi.vercel.app',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/netease/, ''),
          secure: false,
        },
        '/api/meting': {
          target: 'https://api.injahow.cn/meting',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/meting/, ''),
          secure: false,
        },
        '/music-img': {
          target: 'https://p1.music.126.net',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/music-img/, ''),
          secure: false,
        },
        '/api/pic': {
          target: 'https://api.injahow.cn/meting',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/pic/, ''),
          secure: false,
        },
      },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    base: viteEnv.VITE_PUBLIC_PATH || '/',
    build: {
      rollupOptions: {
        output: {
          chunkFileNames: 'static/js/[name]-[hash].js',
          entryFileNames: 'static/js/[name]-[hash].js',
          assetFileNames: 'static/[ext]/[name]-[hash].[ext]',
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.toString().indexOf('.pnpm/') !== -1) {
                return id.toString().split('.pnpm/')[1].split('/')[0].toString()
              } else if (id.toString().indexOf('node_modules/') !== -1) {
                return id
                  .toString()
                  .split('node_modules/')[1]
                  .split('/')[0]
                  .toString()
              }
            }
          },
        },
      },
    },
  }
})
