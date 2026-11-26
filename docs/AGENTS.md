# DevFlow — Agent Context

> Entry point for coding agents and tools. Last updated: 2026-11-26

## Project

AI-powered project and team management web app. Modular monolith: Next.js, TypeScript (strict), PostgreSQL, Prisma, Better Auth, Tailwind, shadcn/ui, pnpm.

## Current state

- U0 setup is in progress. The Next.js TypeScript app runs locally and the repository has formatting, lint, typecheck, and build scripts.
- The next task is **U0.7** after U0.6 documentation work; [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md) is the source of truth for status.

## Read before working

| Need                             | File                      |
| -------------------------------- | ------------------------- |
| Goals, scope, decisions          | docs/PROJECT_OVERVIEW.md  |
| Structure, data, auth, AI design | docs/ARCHITECTURE.md      |
| How to write code                | docs/CODE_STANDARDS.md    |
| Visual and interaction rules     | docs/UI_CONTEXT.md        |
| Process and unit plan            | docs/AI_WORKFLOW_RULES.md |
| Task status                      | docs/PROGRESS_TRACKER.md  |

Read only what the task needs.

## Non-negotiables

- One task at a time; plan and get approval before editing.
- Server-side validation and authorization; workspace-scope all tenant data.
- AI proposes; the user approves; permissions are checked again.
- No secrets in code, logs or Git.
- No invented test results.
- Ask before destructive or architectural changes.

## Commands

Run from the repository root:

```bash
pnpm install
pnpm dev
pnpm check
pnpm build
```

`pnpm check` runs `format:check`, `lint`, and `typecheck`. Test and end-to-end scripts will be added when their tooling is introduced.

## What each agent or tool knows and may do

| Agent / tool         | Gets its context from                             | May                                | Must not                                              |
| -------------------- | ------------------------------------------------- | ---------------------------------- | ----------------------------------------------------- |
| Claude Code          | CLAUDE.md → this file → linked docs               | Read and edit the repo, run checks | Destructive actions without approval                  |
| Other coding agents  | This file                                         | Same, where supported              | Same                                                  |
| DevFlow in-app AI    | Server-built context for the authorized user only | Return validated proposals         | Read the repo or these docs; write to the DB directly |
| Mock provider        | Fixed fixtures                                    | Serve dev and tests                | Call a network                                        |
| GitHub Actions (U11) | Repo and CI secrets                               | Run checks                         | Print secrets                                         |
| Hosting (U11)        | Repo and environment settings                     | Build and deploy                   | Expose server secrets to the client                   |

Support for this file varies between tools; confirm each one actually loads it.

An agent does not remember earlier sessions through these docs unless they are updated. After each task, record status, issues and the next step.

## Environment

Intel Core i5, 8 GB RAM, integrated graphics. Keep services light; no local LLMs.

## Update when

Stack, structure, commands, current state or agent permissions change. This file replaces the separate `PROJECT_CONTEXT.md` named in the source plan.
