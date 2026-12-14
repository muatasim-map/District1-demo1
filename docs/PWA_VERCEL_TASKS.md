# PWA and Vercel runbook

## Current configuration

- [Vite config](../vite.config.js) generates a standalone manifest and Workbox service worker with automatic updates. The manifest uses root scope, the District 1 colors and local 192px and 512px icons. The 512px icon declares both regular and maskable use.
- [HTML entry](../index.html) has `viewport-fit=cover`, the theme color and an Apple touch icon using the existing 192px asset.
- The production build emits `dist/manifest.webmanifest`, `dist/registerSW.js`, `dist/sw.js` and a versioned Workbox file. Precache globs cover JavaScript, CSS, HTML, WOFF2, WebP, PNG and SVG.
- The current workspace has no `vercel.json` or Node engine pin. A deployed HTTPS URL and device installation still need verification.

## Build and verify locally

```powershell
npm ci
npm run typecheck
npm run check:i18n
npm run build
npm run preview -- --port 4173 --strictPort
```

1. Open [the production preview](http://localhost:4173/) in a clean browser profile. Verify the manifest, service worker control and precache in the Application panel. Reload once after the worker activates if needed.
2. Open Home and a sport detail screen, reload offline, then walk through a local booking flow. Check that fonts, imagery and the main screens render. External directions and contact links depend on the destination service.
3. Where available, install from a browser over localhost or HTTPS. Check the icon, standalone launch and bottom safe area. Repeat on iOS Safari and Android on the hosted build.

## Vercel deployment

Use the Vite preset, `npm run build` and output directory `dist`. Use a supported Node runtime such as Node 22.12+ or 24 LTS. The app's screen routes use hashes, so the server can serve the root document using Vercel's default static routing. Confirm this on the preview URL before promoting a release.

If you add cache rules, give `sw.js` and `registerSW.js` revalidation headers and reserve long-lived immutable caching for fingerprinted files. The `/assets/` folder also contains stable public image names such as `home-arena.webp`. Confirm updated images can be fetched on a second deploy.

## Hosted preview checks

- Verify the manifest content type and service-worker registration on HTTPS.
- Refresh from a known hash route and walk the normal booking and account paths in English and Arabic.
- Run the failure, expiry and membership cases from the [demo switches](../README.md#demo-switches).
- Check offline reload, installation and a second release's update behavior. Record the URL, device and result for each test performed.
- Consider a dedicated maskable icon, 180px Apple touch icon and manifest screenshots if device preview shows a gap.
