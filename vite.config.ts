import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// base: './' 이므로 GitHub Pages의 어떤 저장소 이름 아래에서도 동작합니다.
const buildTime = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })

export default defineConfig({
  base: './',
  define: { __BUILD_TIME__: JSON.stringify(buildTime) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: '랑이렁이 다이어리',
        short_name: '랑이렁이',
        description: '둘이서 나누는 일정과 교환 일기',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#fbf6ef',
        theme_color: '#fbf6ef',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
        // 데이터는 항상 서버에서 새로 가져오고, 앱 화면 파일만 캐시합니다.
        navigateFallbackDenylist: [/^\/rest\//, /^\/storage\//, /^\/auth\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'fonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
