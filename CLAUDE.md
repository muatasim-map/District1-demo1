# District 1 in Claude Code

Follow [AGENTS.md](AGENTS.md) and use the latest [screen and route index](docs/SCREEN_BATCHES.md). Screens 32–38 already live in `src/games.jsx`. Start there when a request mentions My Games, rescheduling or cancellation.

For feature work, use [the context checklist](AGENTS.md#context-for-each-task) and [the engineering map](docs/PROJECT_CONTEXT.md#engineering-map) to find the owning component, domain rule and affected routes. The task's attached Stitch exports are visual references. Read the current implementation before carrying forward claims from an earlier prompt or chat.

The [README](README.md) has demo credentials and reproducible booking scenarios. The `district1-preview` configuration in `.claude/launch.json` serves the last production build on port 4173. Run `npm run build` before opening the preview and after changes you want it to show.
