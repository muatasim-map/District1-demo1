# PWA handoff prompt for Antigravity

Paste the block below with the existing District 1 folder open. Claude Code can use [its workspace entry point](../CLAUDE.md) for general feature work.

> Work in the existing District 1 React and Vite PWA. Read `AGENTS.md`, `docs/PROJECT_CONTEXT.md` and `docs/PWA_VERCEL_TASKS.md`. The app covers 57 numbered screens in English and Arabic RTL. This task is limited to PWA and Vercel readiness. Preserve screen design, local assets, hash routing and simulated flows.
>
> Review `vite.config.js`, `index.html`, `public/` and the generated production files. Check the manifest, icons, service-worker registration and offline startup against the runbook. Implement any verified gaps that affect installation, offline startup or hosting. Run typecheck, locale validation and the production build. Serve the result locally and check the manifest, offline reload and installation where the environment supports them.
>
> Report the files changed, the tests you actually performed and the deployment settings or commands needed for a Vercel preview. Treat a hosted deployment as a separate action requiring the user's direction.
