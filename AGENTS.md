# District 1 workspace instructions

Start with the [README](README.md) for the demo and the [screen index](docs/SCREEN_BATCHES.md) for the current frame numbers and routes. Consult [project context](docs/PROJECT_CONTEXT.md) for demo rules and [the PWA runbook](docs/PWA_VERCEL_TASKS.md) for hosting work.

## Scope

Extend the existing React 19 and Vite 8 PWA in place. It covers screens 01–57 in English and Arabic RTL. Keep Expo and React Native migration as separate future work.

- Treat Stitch screenshots and HTML exports as design references. Use the latest frame number and title to identify each screen. Older HTML titles can carry stale numbers. Implement the layout with the app's React components, styles and assets.
- Preserve visuals, copy and artwork outside the requested scope. Put new interface copy in the English and Arabic files under `src/i18n/locales/` and keep their keys aligned. Keep fonts local and reusable SVG artwork under `src/assets/illustrations/`.
- Keep demo rules in the domain layer. Preserve hash routing and payment simulation. Use the platform adapter for storage, sharing, downloads, external links and photo selection. Use fictional data and keep new guest contact fields out of browser storage. See the [existing checkout receipt exception](docs/PROJECT_CONTEXT.md#demo-storage-and-integrations).
- Keep live backend calls, payment credentials, analytics, external scripts and deployment changes outside scope unless requested.

## Source map

| Path | Responsibility |
|---|---|
| `src/main.jsx`, `src/app/App.jsx` | Entry, route transitions, session state and feature wiring |
| `src/navigation/routes.ts` | Route registry, Stitch numbers and navigation metadata |
| `src/domain/` | Venue, booking, membership, account, notification and transaction rules |
| `src/ui/`, `src/design/`, `src/assets/` | Components, labels, visual tokens, icons and artwork |
| `src/i18n/`, `src/platform/index.ts` | Locale rendering and web platform operations |
| `src/features/` and the feature JSX files in `src/` | Screen ownership listed in the [screen index](docs/SCREEN_BATCHES.md) |
| `vite.config.js`, `index.html`, `public/` | PWA configuration, icons and local imagery |

## Verification

```powershell
npm run typecheck
npm run check:i18n
npm run build
```

For UI changes, verify the affected flow at 390 × 844 in English and Arabic. Enter it from the normal app navigation and check the guest, signed-in and error states that the change touches. Use the production preview to verify installation and the service worker.
