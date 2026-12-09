import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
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
