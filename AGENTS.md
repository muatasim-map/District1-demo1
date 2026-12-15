# District 1 workspace instructions

Start with the [README](README.md) for the demo and the [screen index](docs/SCREEN_BATCHES.md) for the current frame numbers and routes. Consult [project context](docs/PROJECT_CONTEXT.md) for demo rules and [the PWA runbook](docs/PWA_VERCEL_TASKS.md) for hosting work.

## Context for each task

1. Begin with the current request and check the working tree for changes already in progress. Identify the affected frame numbers, entry points and state. Use the screenshots and exports attached to the current task as visual evidence.
2. Use the [engineering map](docs/PROJECT_CONTEXT.md#engineering-map) to load the feature and the state it reads or writes. For a card image, inspect its component, CSS and asset references. For a booking change, trace the selected session into the shared store and check all views that consume it.
3. Check claims of current behavior against the running build or source. Record unresolved client policy as a question. Keep sample data and simulated behavior explicit in any handoff.
4. When handing work to another agent, include the user goal, affected routes and files, the demo steps to reproduce, checks run and any open decision. Update the relevant Markdown if the change moves ownership, adds a state or changes the demo path.

## Scope

Extend the existing React 19 and Vite 8 PWA in place. It covers screens 01–57 in English and Arabic RTL. Keep Expo and React Native migration as separate future work.

- Treat Stitch screenshots and HTML exports as design references. Use the latest frame number and title to identify each screen. Older HTML titles can carry stale numbers. Implement the layout with the app's React components, styles and assets.
- Preserve visuals, copy and artwork outside the requested scope. Put new interface copy in the English and Arabic files under `src/i18n/locales/` and keep their keys aligned. Keep fonts local and reusable SVG artwork under `src/assets/illustrations/`.
- Keep demo rules in the domain layer. Preserve hash routing and payment simulation. Use the platform adapter for storage, sharing, downloads, external links and photo selection. Use fictional data and keep new guest contact fields out of browser storage. See the [existing checkout receipt exception](docs/PROJECT_CONTEXT.md#demo-storage-and-integrations).
- Keep live backend calls, payment credentials, analytics, external scripts and deployment changes outside scope unless requested.

## Source map

| Path | Responsibility |
|---|---|
| `src/main.jsx`, `src/app/App.tsx`, `src/app/AppContext.tsx` | Entry, lazy feature wiring, route transitions and session state |
| `src/navigation/routes.ts` | Route registry, Stitch numbers and navigation metadata |
| `src/domain/` | Venue, booking, membership, account, notification and transaction rules |
| `src/ui/`, `src/design/`, `src/assets/` | Components, labels, visual tokens, icons and artwork |
| `src/i18n/`, `src/platform/index.ts` | Locale rendering and web platform operations |
| `src/features/` | Screen ownership listed in the [screen index](docs/SCREEN_BATCHES.md) |
| `src/assets/illustrations/` | Stitch SVG artwork per batch, listed in the [design audit](docs/DESIGN_AUDIT.md#how-artwork-is-organised) |
| `src/pwa/` | Install banner, update prompt and edge-swipe back for the installed app |
| `vite.config.js`, `index.html`, `public/`, `vercel.json` | PWA manifest and service worker, icons, screenshots, local imagery and hosting headers |
| `scripts/check-i18n.mjs` | English and Arabic key parity and keys used in code |

## Docs

| File | Use it for |
|---|---|
| [README](README.md) | Running the demo, the client walkthrough and demo switches |
| [docs/SCREEN_BATCHES.md](docs/SCREEN_BATCHES.md) | Frame numbers, routes, owning files, route guards and per-batch checks |
| [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md) | Engineering map, demo rules, storage, native readiness and open work |
| [docs/DESIGN_AUDIT.md](docs/DESIGN_AUDIT.md) | Stitch comparison status, artwork files and deliberate differences |
| [docs/PWA_VERCEL_TASKS.md](docs/PWA_VERCEL_TASKS.md) | PWA configuration, local verification and Vercel deployment |
| [docs/ANTIGRAVITY_PROMPT.md](docs/ANTIGRAVITY_PROMPT.md) | Ready-to-paste prompts for another agent |

## Verification

```powershell
npm run typecheck
npm run check:i18n
npm run build
```

For local work, `npm run dev` runs Vite with hot reload. `npm run preview` serves the last build from `dist`, so rebuild before checking a change there.

For UI changes, verify the affected flow at 390 × 844 in English and Arabic. Enter it from the normal app navigation and check the guest, signed-in and error states that the change touches. Use the production preview to verify installation and the service worker.
