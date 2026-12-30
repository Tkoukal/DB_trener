import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { APP_NAME } from './src/name.js';

const withName = html => html.replaceAll('%APP_NAME%', APP_NAME);

// doplní název do index.html a do stránky z public/, kterou Vite jen kopíruje
const appName = {
  name: 'app-name',
  transformIndexHtml: { order: 'pre', handler: withName },
  writeBundle({ dir }) {
    const page = join(dir, 'jak-funguje.html');
    writeFileSync(page, withName(readFileSync(page, 'utf8')));
  }
};

export default defineConfig({
  // relativní cesty – funguje na GitHub Pages i v podsložce
  base: './',
  plugins: [
    appName,
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: APP_NAME,
        short_name: APP_NAME,
        description: 'Trenažér na databáze, matiku, ekonomii, němčinu a interakci člověka s počítačem ve stylu Duolinga',
        lang: 'cs',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#2537e8',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,wasm,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      }
    })
  ],
  test: { environment: 'node' }
});
