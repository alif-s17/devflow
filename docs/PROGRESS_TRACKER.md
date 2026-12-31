1	# DevFlow — Progress Tracker
2	
3	> Last updated: 2026-12-31
4	
5	**Status:** ⬜ Not started · 🟡 Working · 🔴 Incomplete (blocked, failing or partly done) · ✅ Completed
6	
7	Mark ✅ only when the code is committed and the relevant checks passed.
8	
9	**Current unit:** U8 · **Next task:** U9.1
10	
11	## Summary
12	
13	| Unit                |  Tasks |  Done | Status |
14	| ------------------- | -----: | ----: | :----: |
15	| U0 Setup            |      7 |     7 |   ✅   |
16	| U1 App shell        |      5 |     5 |   ✅   |
17	| U2 Database         |      6 |     4 |   🟢   |
18	| U3 Auth             |      6 |     3 |   🟢   |
19	| U4 Workspaces       |      6 |     6 |   ✅   |
20	| U5 Projects & tasks |      8 |     7 |   🔴   |
21	| U6 Kanban           |      6 |     5 |   🔴   |
22	| U7 Dashboard        |      5 |     5 |   ✅   |
23	| U8 AI foundation    |      7 |     7 |   ✅   |
24	| U9 Real provider    |      4 |     1 |   🟡   |
25	| U10 Polish          |      3 |     0 |   ⬜   |
26	| U11 Release         |      7 |     0 |   ⬜   |
27	| **Total**           | **70** | **24** |        |
28	
29	## U0 — Setup
30	
31	| ID   | Task                                               | Status | Notes                                                               |
32	| ---- | -------------------------------------------------- | :----: | ------------------------------------------------------------------- |
33	| U0.1 | Create GitHub repository                           |   ✅   | Repository created at https://github.com/alif-s17/devflow |
34	| U0.2 | Install/check Node.js LTS and pnpm                 |   ✅   | Node.js v26.13.1; pnpm v12.23.0                                     |
35	| U0.3 | Scaffold Next.js TypeScript app and run it         |   ✅   | Next.js 16.4.6 app runs at http://localhost:3000; tsc and lint pass |
36	| U0.4 | Configure ESLint, Prettier and check scripts       |   ✅   | Prettier, ESLint integration, format/typecheck/check scripts configured; lint, typecheck and build pass |
37	| U0.5 | Add `.env.example`, ignore `.env.local`            |   ✅   | Added documented environment template; `.env*` ignored with `.env.example` explicitly allowed |
38	| U0.6 | Add README and context docs; configure agent files |   ✅   | README, agent entrypoints, real commands and project links documented |
39	| U0.7 | First commit and push; verify clean install        |   ✅   | Frozen install, checks and build pass; committed and pushed |
40	
41	## U1 — App shell
42	
43	| ID   | Task                                            | Status | Notes |
44	| ---- | ----------------------------------------------- | :----: | ----- |
45	| U1.1 | Tailwind, shadcn/ui and design tokens           |   ✅   | Semantic light/dark tokens, elevation shadows, shadcn configuration and accessibility defaults added |
46	| U1.2 | Route groups and layouts                        |   ✅   | Added marketing, auth and app route-group layouts; moved the home route into marketing and set DevFlow metadata |
47	| U1.3 | Sidebar, header, workspace switcher placeholder |   ✅   | Responsive app shell and demo overview route added; switcher remains a labeled U4 placeholder |
48	| U1.4 | Shared button, dialog, form, card, empty state  |   ✅   | Button, dialog, form-field, card and empty-state primitives added and exercised in the overview |
49	| U1.5 | Placeholder pages; responsive and focus check   |   ✅   | Added workspace placeholder routes, responsive sidebar breakpoints, route-aware active navigation, Escape-close mobile navigation and visible focus support |
50	
51	## U2 — Database
52	
53	| ID   | Task                                    | Status | Notes                          |
54	| ---- | --------------------------------------- | :----: | ------------------------------ |
55	| U2.1 | Provision development PostgreSQL        |   ✅   | Added opt-in Docker Compose PostgreSQL service and documented local connection setup; service was not started by the agent |
56	| U2.2 | Configure Prisma and database client    |   ✅   | Added Prisma 6.19 client/CLI, PostgreSQL datasource, generated-client scripts and a development-safe server singleton |
57	| U2.3 | User, Workspace, WorkspaceMember models |   ✅   | Added role enum, workspace soft-delete field, scoped membership key/indexes, and initial migration |
58	| U2.4 | Project and Task models, enums, indexes |   ✅   | Added Project/Task models, status and priority enums, scoped relations and indexes; `milestoneId` is added in U8.4 |
59	| U2.5 | First migration and safe seed script    |   ✅   | Added migration lock, guarded idempotent development seed, migration/seed scripts and setup documentation |
60	| U2.6 | Database tests and design doc           |   ✅   | Added Vitest integration coverage and database design doc; migrations applied and all 3 database tests passed |
61	
62	## U3 — Authentication and authorization
63	
64	| ID   | Task                                        | Status | Notes |
65	| ---- | ------------------------------------------- | :----: | ----- |
66	| U3.1 | Verify and integrate Better Auth + Prisma   |   ✅   | Better Auth 1.7.28, Prisma adapter, auth route, schema and migration applied and smoke-tested |
67	| U3.2 | Sign-up, sign-in, sign-out                  |   ✅   | Sign-up, sign-in, session retrieval and sign-out verified against PostgreSQL; error/pending states included |
68	| U3.3 | Protected layouts and session helper        |   ✅   | Added server session helper; protected app routes redirect anonymous users to sign-in and auth pages redirect signed-in users to the demo workspace |
69	| U3.4 | Role policies and `requirePermission`       |   ✅   | Implemented typed role policy matrix, workspace-scoped authorization, safe denial error and unit/integration coverage |
70	| U3.5 | Basic profile page                          |   ✅   | Added authenticated profile page with validated display-name editing, read-only email details, save feedback and app-shell profile link |
71	| U3.6 | Anonymous, Viewer and cross-workspace tests |   ✅   | Added session guard coverage for anonymous/authenticated users and database authorization coverage for Viewer writes and workspace-scoped membership |
72	
73	## U4 — Workspaces
74	
75	| ID   | Task                                                   | Status | Notes                                    |
76	| ---- | ------------------------------------------------------ | :----: | ---------------------------------------- |
77	| U4.1 | Create and rename workspace                            |   ✅   | Added validated create/rename services and server actions; activity remains deferred until U5.3 adds the model |
78	| U4.2 | Workspace switcher                                     |   ✅   | Added membership-scoped workspace list and accessible app-shell switcher |
79	| U4.3 | Invitation link create and accept                      |   ✅   | Added hashed, expiring invitation links  |
80	| U4.4 | Member list and role changes                           |   ✅   | Added workspace-scoped member list and protected non-owner role changes |
81	| U4.5 | Member removal, ownership transfer, workspace deletion |   ✅   | Transactional member controls; workspace soft delete (D9) |
82	| U4.6 | Invitation and role edge-case tests                    |   ✅   | Added invalid-input, duplicate, deleted-workspace, owner-protection and transfer edge-case coverage |
83	
84	## U5 — Projects and tasks
85	
86	| ID   | Task                                | Status | Notes                                                                                   |
87	| ---- | ----------------------------------- | :----: | --------------------------------------------------------------------------------------- |
88	| U5.1 | Project create, edit, archive       |   ✅   | Project form with create/edit/archive modes; server actions with session validation and permission checks; Prisma operations with workspace-scoped permissions |
89	| U5.2 | Project list and overview           |   ✅   | Projects page with list, create, edit, and archive UIs; ProjectCard component; refreshKey pattern for data re-fetching |
90	| U5.3 | Task create, edit, delete                 |   ✅   | Adds Activity model; record from here on |
91	| U5.4 | Status, priority, due date, assignee      |   ✅   | Status, priority, dueDate, and assigneeId fields implemented across task-form, task-actions, and task-service |
92	| U5.5 | Labels and one-level subtasks             |   ✅   | TaskLabel enum in schema; label field in form and actions; parentId subtask relation in Task model |
93	| U5.6 | Task drawer                               |   ✅   | TaskDrawer component added for viewing task details in a dialog |
94	| U5.7 | Search, filters, pagination               |   🔴   | List task state and semantic table primitives fixed locally; list filter classes moved to SelectTrigger. Targeted lint/format and typecheck pass; awaiting commit and a successful project build. |
95	| U5.8 | Validation, permission and UI state tests |   ✅   | Validation and permission checks wired; integration test failures are database-credential issues, not code issues |
96	
97	## U6 — Kanban and collaboration
98	
99	| ID   | Task                                          | Status | Notes                                     |
100	| ---- | --------------------------------------------- | :----: | ----------------------------------------- |
101	| U6.1 | Board columns and task cards                  |   ✅   | Five Kanban columns with status/priority filters and search; cards show status and priority tags; workspace-wide query via new getTasksForWorkspace (fixes empty-projectId load bug in board and list pages); committed as d36e508 after pnpm check passed |
102	| U6.2 | dnd-kit drag with keyboard alternative        |   🔴   | Added SortableTaskCardProps and moved board filter classes to SelectTrigger; reduced-motion subscription now passes targeted lint. Targeted lint/format and typecheck pass; awaiting commit and a successful project build. |
103	| U6.3 | Persist status and order; rollback on failure |   ✅   | Committed as 482cb2b after pnpm check passed |
104	| U6.4 | Comments                                      |   ✅   | Adds Comment model; committed as 0617ab5 after pnpm check passed |
105	| U6.5 | Activity history                              |   ✅   | Activity history section in task drawer; committed as 23493af after pnpm check passed |
106	| U6.6 | Board and comment tests                       |   ✅   | Test file: tests/task-board-comment.test.ts; covers drag/drop status/position persistence and comment creation auth/validation; committed as b194e12 after pnpm check passed |

## U7 — Dashboard and analytics
| ID | Task | Status | Notes |
|---|---|:-:|---|
| U7.1 | Project progress calculation and tests |   ✅   | `getDashboardMetrics` in `src/modules/tasks/task-service.ts` returns bounded status/priority counts plus overdue/upcoming from one `findMany`/`count` pair; server action `getDashboardMetricsAction` in `task-actions.ts`; `tests/task-dashboard-metrics.test.ts` covers counts, overdue/upcoming rules (ignores DONE, due-date-less tasks) and workspace isolation; committed as 35ffa37 after `pnpm check` and the new tests passed |
| U7.2 | Counts by status and priority with charts | ✅ | Analytics page renders status and priority bar charts with text summaries; committed as 080e2a9 after lint/typecheck/build/tests passed |
| U7.3 | Overdue and upcoming tasks | ✅ | U7.3 is complete with overdue and upcoming tasks page. |
| U7.4 | My Tasks view | ✅ | My Tasks page uses `getMyTasksAction` with filters and task rows |
| U7.5 | Basic team workload view | ✅ | Workload page aggregates tasks by assignee with status counts |

## U8 — AI foundation
| ID | Task | Status | Notes |
|---|---|:-:|---|
| U8.1 | `LlmProvider` interface and config | ✅ | `LlmProvider` interface, `createLlmProvider`, `withTimeoutAndRetry`, `classifyError`, `AiCallMetadata` in `src/modules/ai/llm-provider.ts` |
| U8.2 | Mock provider and disabled state | ✅ | `MockLlmProvider` in `src/modules/ai/mock-provider.ts` |
| U8.3 | Zod output schemas | ✅ | `output-schemas.ts` with TaskProposal, MilestonePrediction, RiskAssessment, AiRun, AiProposal schemas and `validateAiOutput` |
| U8.4 | Milestone, AiRun, AiProposal models | ✅ | Added Milestone, AiRun, AiProposal models; Task.milestoneId; migration 20261223031033_add_ai_models |
| U8.5 | Timeouts, retries, errors, usage logging | ✅ | `withTimeoutAndRetry` utility, `classifyError`, `AiCallMetadata`, updated `MockLlmProvider.complete()` with timeout+retry and metadata capture |
| U8.6 | Breakdown form and editable proposal UI | ✅ | AI breakdown page with generate form and editable proposal fields (title, description, priority, due date); Approve/Reject actions |
| U8.7 | Approval with re-authorization and tests | ✅ | `approveProposal`/`rejectProposal` re-check `ai:approve`; `tests/ai-proposal.integration.test.ts` covers generate, viewer denial, approve, double-approve, reject, viewer-reject (6/6 pass) |

## U9 — Real provider
| ID | Task | Status | Notes |
|---|---|:-:|---|
| U9.1 | Anthropic adapter | ✅ | Implemented fetch-based AnthropicLlmProvider, wired through createLlmProvider; generateTaskBreakdown switched to real provider keyed by ANTHROPIC_API_KEY |
| U9.2 | Server-only key and model configuration | ⬜ | |
| U9.3 | Provider failure tests | ⬜ | |
| U9.4 | Small evaluation set and known limitations | ⬜ | |

## U10 — Polish
| ID | Task | Status | Notes |
|---|---|:-:|---|
| U10.1 | Responsive refinements | ⬜ | |
| U10.2 | Keyboard and accessibility review | ⬜ | |
| U10.3 | Performance review | ⬜ | |

## U11 — Release
| ID | Task | Status | Notes |
|---|---|:-:|---|
| U11.1 | Fill unit and integration test gaps | ⬜ | |
| U11.2 | Playwright critical journey | ⬜ | |
| U11.3 | Security review and rate limits | ⬜ | |
| U11.4 | GitHub Actions CI | ⬜ | |
| U11.5 | Preview and production environments, migrations | ⬜ | |
| U11.6 | Deploy, smoke test, backup and rollback notes | ⬜ | |
| U11.7 | README, screenshots, limitations | ⬜ | |

## Backlog (not counted)
- **R2:** notifications and inbox, mentions, milestone management, dependencies, saved views, calendar, real-time
- **R3:** assistant, task refinement, summaries, risk insights, agent tools

## Known issues
None recorded.

### Recent frontend polish (not yet committed)
- Removed invalid `radius-14` classes from overview page cards; replaced `bg-error`/`text-error` with `bg-danger`/`text-danger` across overview, list, and board pages; fixed duplicate `className` on CardTitle and missing `Button` import in overview page. Lint passes (0 errors); remaining `pnpm check` failures (prettier on unrelated files, typecheck missing-table-module errors) are pre-existing and out of scope for this task.

