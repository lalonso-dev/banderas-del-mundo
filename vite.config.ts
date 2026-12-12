import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Actualización silenciosa: el niño no ve avisos; la versión nueva entra sola.
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Banderas del Mundo',
        short_name: 'Banderas',
        description: 'Aprende las banderas del mundo jugando.',
        lang: 'es-MX',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        id: '/',
        display: 'standalone',
        orientation: 'any',
        categories: ['education', 'kids'],
        theme_color: '#fff8ec',
        background_color: '#fff8ec',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        // Todo lo que la app necesita sin internet: código, estilos, fuente, banderas (SVG),
        // datos de países y el mapa (TopoJSON). Se descarta la fuente de alfabetos que la app no usa.
        globPatterns: ['**/*.{js,css,html,woff2,svg,json,png}'],
        globIgnores: ['**/nunito-cyrillic*', '**/nunito-vietnamese*'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
})
