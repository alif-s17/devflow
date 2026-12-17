# DevFlow — Progress Tracker

> Last updated: 2026-12-13

**Status:** ⬜ Not started · 🟡 Working · 🔴 Incomplete (blocked, failing or partly done) · ✅ Completed

Mark ✅ only when the code is committed and the relevant checks passed.

**Current unit:** U5 · **Next task:** U5.1

## Summary

| Unit                |  Tasks |  Done | Status |
| ------------------- | -----: | ----: | :----: |
| U0 Setup            |      7 |     7 |   ✅   |
| U1 App shell        |      5 |     5 |   ✅   |
| U2 Database         |      6 |     4 |   🟢   |
| U3 Auth             |      6 |     3 |   🟢   |
| U4 Workspaces       |      6 |     6 |   ✅   |
| U5 Projects & tasks |      8 |     3 |   🟢   |
| U6 Kanban           |      6 |     0 |   ⬜   |
| U7 Dashboard        |      5 |     0 |   ⬜   |
| U8 AI foundation    |      7 |     0 |   ⬜   |
| U9 Real provider    |      4 |     0 |   ⬜   |
| U10 Polish          |      3 |     0 |   ⬜   |
| U11 Release         |      7 |     0 |   ⬜   |
| **Total**           | **70** | **16** |        |

## U0 — Setup

| ID   | Task                                               | Status | Notes                                                               |
| ---- | -------------------------------------------------- | :----: | ------------------------------------------------------------------- |
| U0.1 | Create GitHub repository                           |   ✅   | Repository created at https://github.com/alif-s17/devflow |
| U0.2 | Install/check Node.js LTS and pnpm                 |   ✅   | Node.js v26.13.1; pnpm v12.23.0                                     |
| U0.3 | Scaffold Next.js TypeScript app and run it         |   ✅   | Next.js 16.4.6 app runs at http://localhost:3000; tsc and lint pass |
| U0.4 | Configure ESLint, Prettier and check scripts       |   ✅   | Prettier, ESLint integration, format/typecheck/check scripts configured; lint, typecheck and build pass |
| U0.5 | Add `.env.example`, ignore `.env.local`            |   ✅   | Added documented environment template; `.env*` ignored with `.env.example` explicitly allowed |
| U0.6 | Add README and context docs; configure agent files |   ✅   | README, agent entrypoints, real commands and project links documented |
| U0.7 | First commit and push; verify clean install        |   ✅   | Frozen install, checks and build pass; committed and pushed |

## U1 — App shell

| ID   | Task                                            | Status | Notes |
| ---- | ----------------------------------------------- | :----: | ----- |
| U1.1 | Tailwind, shadcn/ui and design tokens           |   ✅   | Semantic light/dark tokens, elevation shadows, shadcn configuration and accessibility defaults added |
| U1.2 | Route groups and layouts                        |   ✅   | Added marketing, auth and app route-group layouts; moved the home route into marketing and set DevFlow metadata |
| U1.3 | Sidebar, header, workspace switcher placeholder |   ✅   | Responsive app shell and demo overview route added; switcher remains a labeled U4 placeholder |
| U1.4 | Shared button, dialog, form, card, empty state  |   ✅   | Button, dialog, form-field, card and empty-state primitives added and exercised in the overview |
| U1.5 | Placeholder pages; responsive and focus check   |   ✅   | Added workspace placeholder routes, responsive sidebar breakpoints, route-aware active navigation, Escape-close mobile navigation and visible focus support |

## U2 — Database

| ID   | Task                                    | Status | Notes                          |
| ---- | --------------------------------------- | :----: | ------------------------------ |
| U2.1 | Provision development PostgreSQL        |   ✅   | Added opt-in Docker Compose PostgreSQL service and documented local connection setup; service was not started by the agent |
| U2.2 | Configure Prisma and database client    |   ✅   | Added Prisma 6.19 client/CLI, PostgreSQL datasource, generated-client scripts and a development-safe server singleton |
| U2.3 | User, Workspace, WorkspaceMember models |   ✅   | Added role enum, workspace soft-delete field, scoped membership key/indexes, and initial migration |
| U2.4 | Project and Task models, enums, indexes |   ✅   | Added Project/Task models, status and priority enums, scoped relations and indexes; `milestoneId` is added in U8.4 |
| U2.5 | First migration and safe seed script    |   ✅   | Added migration lock, guarded idempotent development seed, migration/seed scripts and setup documentation |
| U2.6 | Database tests and design doc           |   ✅   | Added Vitest integration coverage and database design doc; migrations applied and all 3 database tests passed |

## U3 — Authentication and authorization

| ID   | Task                                        | Status | Notes |
| ---- | ------------------------------------------- | :----: | ----- |
| U3.1 | Verify and integrate Better Auth + Prisma   |   ✅   | Better Auth 1.7.28, Prisma adapter, auth route, schema and migration applied and smoke-tested |
| U3.2 | Sign-up, sign-in, sign-out                  |   ✅   | Sign-up, sign-in, session retrieval and sign-out verified against PostgreSQL; error/pending states included |
| U3.3 | Protected layouts and session helper        |   ✅   | Added server session helper; protected app routes redirect anonymous users to sign-in and auth pages redirect signed-in users to the demo workspace |
| U3.4 | Role policies and `requirePermission`       |   ✅   | Implemented typed role policy matrix, workspace-scoped authorization, safe denial error and unit/integration coverage |
| U3.5 | Basic profile page                          |   ✅   | Added authenticated profile page with validated display-name editing, read-only email details, save feedback and app-shell profile link |
| U3.6 | Anonymous, Viewer and cross-workspace tests |   ✅   | Added session guard coverage for anonymous/authenticated users and database authorization coverage for Viewer writes and workspace-scoped membership |

## U4 — Workspaces

| ID   | Task                                                   | Status | Notes                                    |
| ---- | ------------------------------------------------------ | :----: | ---------------------------------------- |
| U4.1 | Create and rename workspace                            |   ✅   | Added validated create/rename services and server actions; activity remains deferred until U5.3 adds the model |
| U4.2 | Workspace switcher                                     |   ✅   | Added membership-scoped workspace list and accessible app-shell switcher |
| U4.3 | Invitation link create and accept                      |   ✅   | Added hashed, expiring invitation links  |
| U4.4 | Member list and role changes                           |   ✅   | Added workspace-scoped member list and protected non-owner role changes |
| U4.5 | Member removal, ownership transfer, workspace deletion |   ✅   | Transactional member controls; workspace soft delete (D9) |
| U4.6 | Invitation and role edge-case tests                    |   ✅   | Added invalid-input, duplicate, deleted-workspace, owner-protection and transfer edge-case coverage |

## U5 — Projects and tasks

| ID   | Task                                | Status | Notes                                                                                   |
| ---- | ----------------------------------- | :----: | --------------------------------------------------------------------------------------- |
| U5.1 | Project create, edit, archive       |   ✅   | Project form with create/edit/archive modes; server actions with session validation and permission checks; Prisma operations with workspace-scoped permissions |
| U5.2 | Project list and overview           |   ✅   | Projects page with list, create, edit, and archive UIs; ProjectCard component; refreshKey pattern for data re-fetching |
| U5.3 | Task create, edit, delete                 |   ✅   | Adds Activity model; record from here on |
| U5.4 | Status, priority, due date, assignee      |   ✅   | Status, priority, dueDate, and assigneeId fields implemented across task-form, task-actions, and task-service |
| U5.5 | Labels and one-level subtasks             |   ✅   | TaskLabel enum in schema; label field in form and actions; parentId subtask relation in Task model |
| U5.6 | Task drawer                               |   ✅   | TaskDrawer component added for viewing task details in a dialog |
| U5.7 | Search, filters, pagination               |   ⬜   |                                          |
| U5.8 | Validation, permission and UI state tests |   ⬜   |                                          |

## U6 — Kanban and collaboration

| ID   | Task                                          | Status | Notes                                     |
| ---- | --------------------------------------------- | :----: | ----------------------------------------- |
| U6.1 | Board columns and task cards                  |   ⬜   |                                           |
| U6.2 | dnd-kit drag with keyboard alternative        |   ⬜   |                                           |
| U6.3 | Persist status and order; rollback on failure |   ⬜   |                                           |
| U6.4 | Comments                                      |   ⬜   | Adds Comment model                        |
| U6.5 | Activity history                              |   ⬜   | Display history; recording starts earlier |
| U6.6 | Board and comment tests                       |   ⬜   |                                           |

## U7 — Dashboard and analytics

| ID   | Task                                      | Status | Notes |
| ---- | ----------------------------------------- | :----: | ----- |
| U7.1 | Project progress calculation and tests    |   ⬜   |       |
| U7.2 | Counts by status and priority with charts |   ⬜   |       |
| U7.3 | Overdue and upcoming tasks                |   ⬜   |       |
| U7.4 | My Tasks view                             |   ⬜   |       |
| U7.5 | Basic team workload view                  |   ⬜   |       |

## U8 — AI foundation

| ID   | Task                                     | Status | Notes                      |
| ---- | ---------------------------------------- | :----: | -------------------------- |
| U8.1 | `LlmProvider` interface and config       |   ⬜   |                            |
| U8.2 | Mock provider and disabled state         |   ⬜   |                            |
| U8.3 | Zod output schemas                       |   ⬜   |                            |
| U8.4 | Milestone, AiRun, AiProposal models      |   ⬜   | Also adds Task.milestoneId |
| U8.5 | Timeouts, retries, errors, usage logging |   ⬜   |                            |
| U8.6 | Breakdown form and editable proposal UI  |   ⬜   |                            |
| U8.7 | Approval with re-authorization and tests |   ⬜   |                            |

## U9 — Real provider

| ID   | Task                                       | Status | Notes |
| ---- | ------------------------------------------ | :----: | ----- |
| U9.1 | Anthropic adapter                          |   ⬜   |       |
| U9.2 | Server-only key and model configuration    |   ⬜   |       |
| U9.3 | Provider failure tests                     |   ⬜   |       |
| U9.4 | Small evaluation set and known limitations |   ⬜   |       |

## U10 — Polish

| ID    | Task                              | Status | Notes |
| ----- | --------------------------------- | :----: | ----- |
| U10.1 | Responsive refinements            |   ⬜   |       |
| U10.2 | Keyboard and accessibility review |   ⬜   |       |
| U10.3 | Performance review                |   ⬜   |       |

## U11 — Release

| ID    | Task                                            | Status | Notes |
| ----- | ----------------------------------------------- | :----: | ----- |
| U11.1 | Fill unit and integration test gaps             |   ⬜   |       |
| U11.2 | Playwright critical journey                     |   ⬜   |       |
| U11.3 | Security review and rate limits                 |   ⬜   |       |
| U11.4 | GitHub Actions CI                               |   ⬜   |       |
| U11.5 | Preview and production environments, migrations |   ⬜   |       |
| U11.6 | Deploy, smoke test, backup and rollback notes   |   ⬜   |       |
| U11.7 | README, screenshots, limitations                |   ⬜   |       |

## Backlog (not counted)

- **R2:** notifications and inbox, mentions, milestone management, dependencies, saved views, calendar, real-time
- **R3:** assistant, task refinement, summaries, risk insights, agent tools

## Known issues

None recorded.

## Session log

| Date       | Task     | What happened             | Checks run | Next |
| ---------- | -------- | ------------------------- | ---------- | ---- |
| 2026-11-26 | Planning | Context documents drafted | –          | U0.1 |
| 2026-11-26 | U0.1     | GitHub repository verified at https://github.com/alif-s17/devflow | repository page and main branch verified | U0.2 |
| 2026-11-26 | U0.6     | README and agent context updated; setup commands documented | format:check, lint, typecheck, build passed | U0.7 |
| 2026-11-26 | U0.7     | Initial tree committed and pushed to GitHub; frozen install and production validation passed | install --frozen-lockfile, check, build passed | U1.1 |
| 2026-11-26 | U1.1     | Tailwind semantic tokens and shadcn/ui configuration added; light/dark themes, focus ring and reduced-motion defaults included | format:check, lint, typecheck, build passed | U1.2 |
| 2026-11-26 | U1.1     | Updated UI context reviewed; reusable light/dark elevation tokens added for cards, raised surfaces and floating layers | format:check, lint, typecheck, build passed | U1.2 |
| 2026-11-26 | U1.2     | Added marketing, auth and app route groups with shared layout boundaries; moved the home route into marketing and replaced starter metadata | check, typecheck, build passed | U1.3 |
| 2026-11-26 | U1.3     | Added responsive app shell with sidebar, header actions, active overview navigation and a labeled workspace switcher placeholder; added demo workspace overview route | pnpm check, build passed | U1.4 |
| 2026-11-26 | U1.4     | Added shared Button, Dialog, FormField, Card and EmptyState primitives with token-based styling; updated the overview empty state to use the shared components | pnpm check, build passed | U1.5 |
| 2026-11-26 | U1.5     | Added workspace placeholder pages for Projects, My Tasks, Board, List and Settings; added responsive sidebar states, route-aware active navigation and Escape-close mobile navigation | pnpm check, build passed | U2.1 |
| 2026-11-28 | U2.1     | Added an opt-in PostgreSQL 16 Compose service with healthcheck, persistent local volume and documented `DATABASE_URL`; no database service was started on the device | pnpm check passed; Compose config not run because Docker is unavailable | U2.2 |
| 2026-11-28 | U2.2     | Configured Prisma against the Compose PostgreSQL service, added the reusable server client and database validation/generation scripts | Docker healthcheck, `pnpm db:validate`, `pnpm db:generate`, pnpm check passed | U2.3 |
| 2026-11-28 | U2.3     | Added User, Workspace and WorkspaceMember Prisma models with Role enum, tenant membership constraints, and the first migration | `pnpm db:validate` with documented local URL, `pnpm db:generate`, pnpm check passed; migration SQL generated without a running database | U2.4 |
| 2026-11-29 | U2.4     | Added Project and Task Prisma models, ProjectStatus/TaskStatus/Priority enums, one-level subtasks, scoped relations and required indexes; left `milestoneId` for U8.4 | `pnpm db:validate` with documented local URL, `pnpm db:generate`, `pnpm check`, `git diff --check` passed; migration consistency command unavailable because the existing migrations directory has no `migration_lock.toml` | U2.5 |
| 2026-11-29 | U2.5     | Added PostgreSQL migration lock, idempotent development seed for a demo user/workspace/project/tasks, guarded production execution, and documented `db:migrate`/`db:seed` commands | `pnpm db:validate`, `pnpm db:generate`, `node --check prisma/seed.mjs`, `pnpm check`, production guard passed; seed blocked by unavailable PostgreSQL (`P1001`), migration diff requires an unavailable shadow database | U2.6 |
| 2026-11-29 | U2.6     | Added Vitest database integration tests for workspace scoping, defaults, task hierarchy, and uniqueness; added `docs/DATABASE_DESIGN.md` and README test guidance | `pnpm test` passed with 3 tests skipped because `DATABASE_URL` is not configured; `pnpm check` passed; `pnpm db:generate` passed; `pnpm db:validate` passed with the documented local URL; PostgreSQL integration execution remains unavailable (`P1001`) | Start PostgreSQL test DB, run `pnpm db:migrate`, then rerun `pnpm test` and complete U2.6 |
| 2026-11-29 | U2.6     | Retried against the running PostgreSQL Compose service; applied all committed migrations and verified workspace scoping, defaults/subtasks, and uniqueness constraints | `docker compose ps` healthy; `pnpm db:migrate` passed; `pnpm test` passed with 3/3 tests | U3.3 |
| 2026-11-29 | U3.1/U3.2 | Integrated Better Auth 1.7.28 with the Prisma adapter and generated auth tables/migration; added the Next route handler, sign-up/sign-in pages and app-shell sign-out control | `pnpm db:validate`, `pnpm db:generate`, `pnpm check`, `pnpm test` (3 DB tests skipped without a database), and `pnpm build` passed; auth database execution remains unavailable because PostgreSQL is not running | Commit the scoped U3 changes, then continue with U3.3 |
| 2026-11-30 | U3.1/U3.2 | Applied the Better Auth migration and verified disposable-account sign-up, sign-in, session retrieval and sign-out against the local PostgreSQL service; removed smoke-test accounts | `docker compose ps` healthy; `pnpm db:migrate` passed with no pending migrations; auth API smoke test returned 200 for all four flows; `pnpm check`, `pnpm test`, `pnpm build`, and `git diff --check` passed (database tests skipped in the check environment) | Commit complete; continue with U3.3 |
| 2026-11-30 | U3.3     | Added the server session helper and enforced authentication at the app layout; signed-in users are redirected away from sign-in and sign-up | `pnpm check`, `pnpm test` passed (3 database tests skipped without a test `DATABASE_URL`), `pnpm build`, and `git diff --check` passed; build reports the existing missing `BETTER_AUTH_SECRET` warning in this shell | U3.4 |
| 2026-11-30 | U3.4     | Added the typed OWNER/ADMIN/MEMBER/VIEWER permission matrix, workspace-scoped `requirePermission`, safe authorization error, Vitest alias configuration and authorization coverage; pending commit | `pnpm check` passed; `pnpm test` passed with 5 policy tests and 6 database tests skipped without `DATABASE_URL`; `git diff --check` passed | Commit U3.4, then continue with U3.5 |
| 2026-11-30 | U3.5     | Added authenticated profile page with server-validated display-name updates, read-only email details, pending/success/error form states and a profile link in the app header | `pnpm check`, `pnpm test` (7 passed, 6 database/authorization integration tests skipped without `DATABASE_URL`), `pnpm build`, and `git diff --check` passed; build retains the existing missing `BETTER_AUTH_SECRET` warning | Commit U3.5; resolve the pending U3.4 commit, then continue with U3.6 |
| 2026-11-30 | U3.6     | Added anonymous/authenticated session-guard tests and expanded database authorization coverage for same-user workspace scoping, Viewer write denial and cross-workspace denial | `pnpm check`, `pnpm test` (18/18 against the healthy local PostgreSQL service), `pnpm build`, and `git diff --check` passed; build retains the existing missing `BETTER_AUTH_SECRET` warning in this shell | Commit the scoped U3 changes, then continue with U4.1 |
| 2026-11-30 | U4.1     | Added workspace creation with owner membership, workspace rename with settings authorization, validated forms, first-workspace routing and workspace-aware shell links; activity remains deferred until U5.3 | `pnpm check` passed; `pnpm test` passed (13 passed, 9 database tests skipped without `DATABASE_URL`); `pnpm build` passed with the existing missing `BETTER_AUTH_SECRET` warnings; `git diff --check` passed | Commit U4.1, then continue with U4.2 |
| 2026-11-30 | U4.2     | Added membership-scoped workspace summaries and an accessible responsive switcher with active-workspace state, keyboard/outside-click close behavior, and create-workspace entry point | `pnpm check` passed; `DATABASE_URL=... pnpm test` passed (23/23); `pnpm build` passed with the existing missing `BETTER_AUTH_SECRET` warnings; `git diff --check` passed | Commit U4.2, then continue with U4.3 |
| 2026-11-30 | U4.3     | Added hashed, expiring one-time invitation links, role selection, authenticated acceptance route, and invitation integration/validation coverage | `pnpm db:migrate`, `pnpm db:generate`, `pnpm check`, `pnpm test` (29/29), `pnpm build`, and `git diff --check` passed; build retains the existing missing `BETTER_AUTH_SECRET` warnings | Commit U4.3, then continue with U4.4 |
| 2026-11-30 | U4.4     | Added workspace-scoped member listing, manager-only role controls, validated non-owner role changes, and authorization coverage for Viewer, Owner and cross-workspace denial | `pnpm check`, `DATABASE_URL=... pnpm test` (32/32), `pnpm build`, and `git diff --check` passed; build retains the existing missing `BETTER_AUTH_SECRET` warnings | Commit U4.4, then continue with U4.5 |
| 2026-11-30 | U4.5     | Added transactional member removal and ownership transfer, owner-only workspace soft deletion, settings controls, and integration coverage for authorization and hidden deleted workspaces | `pnpm db:migrate` (no pending migrations), `pnpm check`, `DATABASE_URL=... pnpm test` (35/35), `pnpm build`, and `git diff --check` passed; build retains the existing missing `BETTER_AUTH_SECRET` warnings | Commit U4.5, then continue with U4.6 |
| 2026-11-30 | U4.6     | Added invitation validation, duplicate acceptance, deleted-workspace, owner-protection and ownership-transfer edge-case integration tests | focused U4.6 tests (13/13), `pnpm check`, `DATABASE_URL=... pnpm test` (39/39), `pnpm build`, and `git diff --check` passed; build retains the existing missing `BETTER_AUTH_SECRET` warnings | U5.1 |
| 2026-12-13 | U5.1     | Implemented project create, edit, archive with ProjectForm component (three modes), server actions with session validation and permission checks, Prisma operations with workspace-scoped permissions, and Policy updates for project:create/project:update/project:delete | `pnpm check` passed; `pnpm build` passed | U5.2 |
| 2026-12-13 | U5.3     | Implemented task create, edit, delete with Activity model recording, task-service, task-actions, and TaskForm component | `pnpm check` passed; `pnpm build` passed | U5.4 |
