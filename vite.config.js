import { defineConfig, version as viteVersion } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { versionPlugin } from './scripts/versioning.mjs'

// Single source of truth for name/brand — edited by `npm run create-app`.
const APP = JSON.parse(readFileSync(new URL('./src/app.json', import.meta.url), 'utf8'))
const TITLE = `${APP.brand.app} · ${APP.brand.org}`
const REACT_VERSION = JSON.parse(readFileSync(new URL('./node_modules/react/package.json', import.meta.url), 'utf8')).version

/* Automatic version / build info: rules in version.config.json, logic in scripts/versioning.mjs.
   The version and build number are stamped on every git commit by .githooks/pre-commit. */

/** Replace %APP_*% tokens in index.html. */
const htmlBrand = () => ({
  name: 'html-brand',
  transformIndexHtml: (html) => html
    .replaceAll('%APP_TITLE%', TITLE)
    .replaceAll('%APP_DESCRIPTION%', APP.manifest.description)
    .replaceAll('%APP_THEME%', APP.manifest.themeColor)
    .replaceAll('%APP_ID%', APP.id)
})

export default defineConfig({
  plugins: [
    react(),
    htmlBrand(),
    versionPlugin({ root: fileURLToPath(new URL('.', import.meta.url)), extra: { react: REACT_VERSION, vite: viteVersion } }),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: `${APP.brand.app} — ${APP.brand.org}`,
        short_name: APP.brand.app,
        description: APP.manifest.description,
        theme_color: APP.manifest.themeColor,
        background_color: APP.manifest.backgroundColor,
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
          { name: `Chat with ${APP.brand.app}`, url: '/app/chat' },
          { name: 'Frontend Creator', url: '/app/creator' },
          { name: 'Component kit', url: '/kit' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/version\.json$/],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      },
      devOptions: { enabled: false }
    })
  ],
  // UPDATER_URL=http://127.0.0.1:8787 npm run dev → talk to a local `node scripts/updater.mjs serve` (README → Auto-updates)
  server: { host: '0.0.0.0', allowedHosts: true, proxy: process.env.UPDATER_URL ? { '/api/update': { target: process.env.UPDATER_URL, changeOrigin: true } } : undefined },
  preview: { host: '0.0.0.0', allowedHosts: true },
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return
          if (id.includes('recharts') || id.includes('d3-')) return 'charts'
          if (id.includes('react-markdown') || id.includes('remark') || id.includes('micromark') || id.includes('mdast') || id.includes('hast')) return 'markdown'
        }
      }
    }
  }
})
