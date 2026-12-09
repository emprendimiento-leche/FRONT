import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Íconos de la app a partir de public/icon.svg. Se regeneran con: npx pwa-assets-generator
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    // Fondo de marca también en el ícono maskable y en el de Apple (sin transparencia).
    maskable: { sizes: [512], padding: 0.2, resizeOptions: { background: '#6D4C41' } },
    apple: { sizes: [180], padding: 0.2, resizeOptions: { background: '#6D4C41' } },
  },
  images: ['public/icon.svg'],
});
