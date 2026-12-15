# PWA and Vercel runbook

## Current configuration

- [Vite config](../vite.config.js) generates the standalone manifest and Workbox service worker. The manifest includes regular and maskable icons, shortcuts and install screenshots. The app handles update prompts through [usePwa](../src/pwa/usePwa.ts).
- The [HTML entry](../index.html) includes `viewport-fit=cover`, the theme color and a dedicated Apple touch icon.
- The production build generates `dist/manifest.webmanifest`, `dist/sw.js` and a versioned Workbox file. Precache globs cover JavaScript, CSS, HTML, WOFF2, WebP, PNG and SVG, with manifest screenshots excluded from precache.
- [Vercel configuration](../vercel.json) defines the build and cache headers. [package.json](../package.json) declares Node 22.12 or later. Verify the target HTTPS deployment and device installation before sharing it.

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

The Vercel build runs typecheck, locale validation and the Vite build, with output in `dist`. Use a supported Node runtime such as Node 22.12+ or 24 LTS. The app's screen routes use hashes, so the server serves the root document through Vercel's default static routing. Confirm this on the preview URL before promoting a release.

If you add cache rules, give `sw.js` and `registerSW.js` revalidation headers and reserve long-lived immutable caching for fingerprinted files. The `/assets/` folder also contains stable public image names such as `home-arena.webp`. Confirm updated images can be fetched on a second deploy.

## Hosted preview checks

- Verify the manifest content type and service-worker registration on HTTPS.
- Refresh from a known hash route and walk the normal booking and account paths in English and Arabic.
- Run the failure, expiry and membership cases from the [demo switches](../README.md#demo-switches).
- Check offline reload, installation and a second release's update behavior. Record the URL, device and result for each test performed.
