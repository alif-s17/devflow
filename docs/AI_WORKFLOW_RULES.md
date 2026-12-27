# DevFlow — AI Workflow Rules and Unit Plan


> How to build DevFlow with a coding agent (Claude Code in VS Code). Last updated: 2026-11-26

## 1. Roles

- **You:** choose the task, approve the plan, review the diff, commit.
- **Agent:** inspect, plan, implement one slice, run checks, report.
- **DevFlow's in-product AI is separate** from the coding agent.

## 2. Hard rules for the agent

1. Work on one task ID at a time.
2. Read AGENTS.md, PROGRESS_TRACKER.md and relevant docs first.
3. Propose a short plan and file list; wait for approval before editing.
4. Don't rewrite unrelated files.
5. Explain any new dependency before adding it.
6. Schema changes include a migration and doc update.
7. Never weaken authorization or tests to get a pass.
8. Never expose or commit secrets.
9. Never claim a check passed unless it ran; show failures.
10. Ask before destructive commands, data deletion or architecture changes.
11. If docs conflict or are silent, ask; don't guess.

## 3. Task loop

Read → Inspect → Plan → **Approve** → Implement → Explain → Check → **Review diff** → Fix → Commit → Update tracker

If the same fix fails twice, stop, summarize what was tried, and re-plan.

## 4. Prompt templates

**Plan**

```text
Task: <ID and title from PROGRESS_TRACKER.md>.
Read AGENTS.md and the relevant docs. Inspect the existing code.
Give a short plan, files to change, tests to add, and open questions.
Do not edit yet.
```

**Implement**

```text
Implement the approved plan for <ID> only. Follow CODE_STANDARDS.md.
Add tests, run the required checks, and report actual output.
```

**Review**

```text
Review the diff for <ID>: validation, authorization, workspace scoping,
error states, tests. List problems by severity. Do not edit yet.
```

**Close**

```text
Update PROGRESS_TRACKER.md for <ID>, add a session log line,
and suggest a commit message.
```

## 5. Unit plan

Task IDs match PROGRESS_TRACKER.md. A unit closes only when its exit criteria pass.

| Unit                | Goal                         | Depends on | Exit criteria                                                            |
| ------------------- | ---------------------------- | ---------- | ------------------------------------------------------------------------ |
| U0 Setup            | Running, pushed Next.js app  | –          | Clean install from README; lint and typecheck pass; no secrets committed |
| U1 App shell        | Design system and layout     | U0         | Works on desktop and mobile; visible focus                               |
| U2 Database         | Prisma schema and migrations | U0         | Migrations apply to a clean DB; seed and DB tests pass                   |
| U3 Auth             | Sessions and policies        | U2         | Anonymous blocked; cross-workspace and Viewer-write tests pass           |
| U4 Workspaces       | Multi-user workspaces        | U1, U3     | Members see only their workspaces; invite edge cases tested              |
| U5 Projects & tasks | Core management              | U4         | CRUD works; invalid input rejected; permissions tested                   |
| U6 Kanban           | Board and collaboration      | U5         | Moves persist; failures roll back; comments scoped                       |
| U7 Dashboard        | Progress views               | U5         | Metrics from DB facts; empty states; bounded queries                     |
| U8 AI foundation    | Mock breakdown flow          | U5         | No API key needed; invalid output rejected; no direct AI writes          |
| U9 Real provider    | Anthropic adapter            | U8         | Provider errors don't break core flows; approval re-authorized           |
| U10 Polish          | Responsive, accessible       | U6, U7     | No major navigation or accessibility blockers                            |
| U11 Release         | Test, secure, deploy         | U9, U10    | CI and production smoke tests pass; README complete                      |

## 6. Per-unit instructions

| Unit | Agent must watch for                          | Verify by                           |
| ---- | --------------------------------------------- | ----------------------------------- |
| U0   | Current stable versions; no extra libraries   | Fresh clone install                 |
| U1   | Tokens from UI_CONTEXT.md; no real data yet   | Keyboard and mobile check           |
| U2   | Only R1 entities; deliberate delete behaviour | Reset test DB, migrate, seed        |
| U3   | Library compatibility; no custom auth         | Negative tests                      |
| U4   | Last Owner protection; hashed invite tokens   | Role-change tests                   |
| U5   | Assignee and parent belong to same scope      | Cross-workspace tests               |
| U6   | Position ordering; optimistic rollback        | E2E drag and keyboard move          |
| U7   | No invented metrics                           | Compare with seeded data            |
| U8   | Output limits; double-approval prevention     | Malformed mock output tests         |
| U9   | Keys server-only; timeouts and retries        | Disabled and failing provider tests |
| U10  | No scope creep into R2                        | Manual accessibility pass           |
| U11  | Rate limits; separate production secrets      | Playwright journey and smoke test   |

Tests are written inside each unit. U11 fills gaps; it is not where testing begins.

## 7. Session discipline (8 GB machine)

One dev server, managed database, no local LLMs, few browser tabs. Start a fresh agent session per task when context gets long.
