import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    VitePWA({
      // 'prompt': el usuario decide cuándo actualizar (toast en la app).
      registerType: 'prompt',
      injectRegister: false,
      devOptions: { enabled: false },
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Lácteos del Valle — Gestión',
        short_name: 'Lácteos',
        lang: 'es-PE',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        // Mismo color que el token de marca (--primary) y el theme-color de index.html.
        theme_color: '#6D4C41',
        background_color: '#FBF9F8',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Ni la API ni el seguimiento público se sirven desde el shell cacheado.
        navigateFallbackDenylist: [/^\/api\//, /^\/seguimiento\//],
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), handler: 'NetworkOnly' },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/seguimiento/'),
            handler: 'NetworkOnly',
          },
        ],
        cleanupOutdatedCaches: true,
      },
    }),
    cloudflare({
      auxiliaryWorkers: [{ configPath: '../BACK/wrangler.jsonc' }],
      persistState: { path: '../.wrangler-local' },
    }),
  ],
  resolve: {
    dedupe: ['zod', 'hono'],
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
});
