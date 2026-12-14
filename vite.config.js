import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'prompt',
    includeManifestIcons: false,
    manifest: {
      id: '/',
      name: 'District 1',
      short_name: 'District 1',
      lang: 'en',
      description: 'District 1 sports arena client demo',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      display_override: ['standalone'],
      orientation: 'portrait',
      categories: ['sports', 'lifestyle'],
      theme_color: '#0B0D0E',
      background_color: '#0B0D0E',
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ],
      shortcuts: [
        {
          name: 'Book a Court',
          short_name: 'Book',
          description: 'Browse Football, Padel, and Badminton courts',
          url: '/#sports',
          icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
        },
        {
          name: 'My Games',
          short_name: 'My Games',
          description: 'View upcoming bookings and entry passes',
          url: '/#my-games',
          icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
        },
        {
          name: 'Arena Pro',
          short_name: 'Membership',
          description: 'Open your digital membership card and credits',
          url: '/#membership',
          icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
        }
      ],
      screenshots: [
        {
          src: '/screenshots/home-mobile.png',
          sizes: '390x844',
          type: 'image/png',
          form_factor: 'narrow',
          label: 'District 1 Home — Book Football, Padel, and Badminton'
        },
        {
          src: '/screenshots/padel-mobile.png',
          sizes: '390x844',
          type: 'image/png',
          form_factor: 'narrow',
          label: 'Padel Court Map & Live Slot Availability'
        },
        {
          src: '/screenshots/home-wide.png',
          sizes: '1280x720',
          type: 'image/png',
          form_factor: 'wide',
          label: 'District 1 Sports Arena — Desktop View'
        }
      ]
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,woff2,webp,png,svg}'],
      globIgnores: ['screenshots/**'],
      // Only Vite's content-hashed bundles under assets/ skip Workbox revisions; unhashed public/assets/*.webp keep MD5 revisions.
      dontCacheBustURLsMatching: /^assets\/.*-[A-Za-z0-9_-]{8}\.(?:js|css|woff2?)$/
    }
  })]
})
