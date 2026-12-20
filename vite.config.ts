import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const now = new Date();
const p = (n: number) => String(n).padStart(2, '0');
const build = `0.5.1 · ${p(now.getDate())}.${p(now.getMonth() + 1)}.${now.getFullYear()} ${p(now.getHours())}:${p(now.getMinutes())}`;

export default defineConfig({
  base: '/coonilingo/',
  define: { __BUILD__: JSON.stringify(build) },
  plugins: [VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['coonie.svg', 'apple-touch-icon.png'],
    manifest: {
      id: '/coonilingo/', name: 'CooniLingo', short_name: 'CooniLingo', lang: 'de',
      description: 'Sprachen mit Köpfchen – Spanisch und Englisch',
      theme_color: '#EEF1F6', background_color: '#EEF1F6', display: 'standalone', orientation: 'portrait',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
  })],
});
