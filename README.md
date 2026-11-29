# DevFlow

DevFlow is an AI-powered project and team management web app for individual developers and small software teams. It combines project planning, task tracking, collaboration, progress reporting, and permission-controlled AI assistance.

The project is being built as a tested modular monolith. Core project-management features must work without an AI provider, and every AI write remains an editable proposal that requires user approval.

## Current status

The repository is in the setup phase. The Next.js app runs locally, and the current implementation task is tracked in [docs/PROGRESS_TRACKER.md](./docs/PROGRESS_TRACKER.md).

## Prerequisites

- Node.js 26 LTS or a compatible current LTS release
- pnpm 12 (`corepack enable` can activate the package manager declared in `package.json`)
- Docker Desktop or another Docker Compose-compatible runtime (only needed for the optional local PostgreSQL service)

## Local setup

```bash
pnpm install
Copy-Item .env.example .env.local
docker compose up -d postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The current setup can run without a database or AI provider; later units add those integrations.

The Compose file provisions PostgreSQL with the development-only credentials used by `.env.example`. Stop it with `docker compose down`; add `-v` only when you intentionally want to remove the local database volume. Never commit `.env.local` or put secrets in `NEXT_PUBLIC_*` variables. See [.env.example](./.env.example) for the documented configuration surface.

## Commands

| Command             | Purpose                                      |
| ------------------- | -------------------------------------------- |
| `pnpm dev`          | Start the Next.js development server         |
| `pnpm format`       | Format supported project files with Prettier |
| `pnpm format:check` | Check formatting without changing files      |
| `pnpm lint`         | Run ESLint                                   |
| `pnpm typecheck`    | Run TypeScript without emitting files        |
| `pnpm check`        | Run formatting, lint, and type checks        |
| `pnpm build`        | Create a production build                    |
| `pnpm start`        | Serve a production build                     |
| `pnpm db:migrate`   | Apply committed migrations to the database   |
| `pnpm db:seed`      | Add or refresh local development fixtures    |
| `pnpm test`         | Run database integration tests               |

`pnpm db:seed` is intentionally blocked when `NODE_ENV=production` and is
safe to run repeatedly. It creates the `demo@devflow.local` user, a demo
workspace, one project, and two tasks. Do not run it against a production
database.

Database integration tests use the configured `DATABASE_URL`. If it is not set,
the tests are skipped with an explicit message; use a migrated disposable
PostgreSQL database for a full run. See [docs/DATABASE_DESIGN.md](./docs/DATABASE_DESIGN.md)
for schema constraints and test coverage.

## Project context

Read these documents before making changes:

- [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md) — goals, scope, user journey, and decisions
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — stack, layers, data model, authorization, and AI boundaries
- [docs/CODE_STANDARDS.md](./docs/CODE_STANDARDS.md) — coding, testing, security, and review standards
- [docs/UI_CONTEXT.md](./docs/UI_CONTEXT.md) — visual and interaction direction
- [docs/AI_WORKFLOW_RULES.md](./docs/AI_WORKFLOW_RULES.md) — task workflow and unit plan
- [docs/PROGRESS_TRACKER.md](./docs/PROGRESS_TRACKER.md) — source of truth for task status

Agent-specific instructions are in [AGENTS.md](./AGENTS.md) and [docs/AGENTS.md](./docs/AGENTS.md).

## Planned stack

Next.js App Router, React, TypeScript strict mode, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma, Better Auth, Zod, Vitest, Testing Library, Playwright, and an adapter-based mock/Anthropic AI provider. Dependencies are introduced only when their unit requires them.

## Development principles

- Keep tenant data workspace-scoped and enforce authorization on the server.
- Validate untrusted input and AI output with schemas.
- Treat AI output as a proposal; re-authorize before any approved write.
- Make incremental changes, add relevant tests, and update the tracker after each task.
