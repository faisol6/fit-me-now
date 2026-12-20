import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon.svg'],
      manifest: {
        name: 'FitPro TH – ฟิตเนสส่วนตัว & โภชนาการ AI',
        short_name: 'FitPro TH',
        description: 'โปรแกรมเวท 5 วัน (ม้านั่ง ดัมเบล 40 กก. บาร์ดึงข้อ) + คาร์ดิโอ + เช็คลิสต์แคลอรี่ + AI สแกนอาหาร',
        lang: 'th',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#090d16',
        theme_color: '#10b981',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,webp}'],
        globIgnores: ['**/chunk[0-3]-*.js'],
        runtimeCaching: [
          {
            urlPattern: /chunk[0-3]-.*\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'anatomy-3d-models',
              expiration: {
                maxEntries: 8,
                maxAgeSeconds: 60 * 60 * 24 * 60,
              },
            },
          },
        ],
      },
    }),
  ],
});
