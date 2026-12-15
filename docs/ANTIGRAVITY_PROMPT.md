# Prompts for Antigravity

Paste one block at a time with the District 1 folder open. Claude Code uses [its workspace entry point](../CLAUDE.md) instead.

The PWA configuration is already in place: manifest with regular and maskable icons, shortcuts and screenshots, a Workbox service worker with an update prompt, an install banner, and `vercel.json` with cache headers. The prompts below verify and deploy it rather than rebuild it.

## 1. Verify the PWA locally

> Work in the existing District 1 React and Vite PWA. Read `AGENTS.md`, `docs/PROJECT_CONTEXT.md` and `docs/PWA_VERCEL_TASKS.md`. Do not change screen design, copy, artwork, hash routing or the simulated payment flows.
>
> Run `npm ci`, `npm run typecheck`, `npm run check:i18n` and `npm run build`. Serve the build with `npm run preview -- --port 4173 --strictPort`. In DevTools > Application, check the manifest (name, icons, maskable icon, shortcuts, screenshots), the service worker's state and the precache. Load Home and a sport detail page, go offline, reload and confirm both render. Check that a new build triggers the update prompt.
>
> Fix only gaps that block installation, offline start-up or hosting. Report the files you changed and, for each check, what you actually ran and saw. List anything you could not test.

## 2. Deploy a Vercel preview

> Using `docs/PWA_VERCEL_TASKS.md`, prepare a Vercel preview deployment of District 1. Confirm `vercel.json` (build command, `dist` output, headers) and the Node version in `package.json`. Give me the exact commands for a preview deploy and, separately, for production. Do not deploy until I confirm. After I deploy, walk the "Hosted preview checks" section on the preview URL and report each result with the device and browser used.

## 3. Check one screen batch

Replace the batch with one row from `docs/SCREEN_BATCHES.md` (01–09, 10–14, 15–22, 23–31, 32–38, 39–47 or 48–57).

> Check District 1 screens **10–14** at 390 × 844 in English and then Arabic. Read `docs/SCREEN_BATCHES.md` for the routes, guards and checks for this batch, and `docs/DESIGN_AUDIT.md` for the differences that are intentional. Enter each screen through the normal app flow, not by typing the hash, and cover the guest and signed-in variants where they differ (demo sign-in details are in the README).
>
> Report, per screen: layout problems (overflow, clipped text, sticky bars covering content), broken or missing actions, RTL problems (alignment, mirrored icons, numbers, times and phone numbers reading the wrong way) and console errors. Do not fix anything listed as intentional. Propose fixes before making them, and keep new copy in both `src/i18n/locales/en` and `src/i18n/locales/ar` with matching keys.

## 4. Compare a batch with new Stitch exports

> I'm pasting the Stitch HTML for District 1 screens **NN–NN**. Follow "Auditing a batch" in `docs/DESIGN_AUDIT.md`. Compare every SVG and card treatment with the app's artwork file for this batch, port anything missing into that file, and wire it into the screen. Keep the source `viewBox`, colours, opacities and dash patterns. Run typecheck, the i18n check and the build, check the screens at 390 × 844 in English and Arabic, then update `docs/DESIGN_AUDIT.md` with the results and any new intentional difference.
