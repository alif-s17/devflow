<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# DevFlow agent entrypoint

Read [docs/AGENTS.md](docs/AGENTS.md) for the project context and working rules. Before implementation, read the task in [docs/PROGRESS_TRACKER.md](docs/PROGRESS_TRACKER.md) and only the linked design documents needed for that task.

Use the repository's pnpm scripts for checks. Do not add dependencies, change architecture, expose secrets, or make destructive changes without explicit approval. Keep changes limited to one task ID, review the diff, report actual check results, and update the tracker and session log when the task is complete.
