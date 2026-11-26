# DevFlow — Project Overview

> Status: Planning baseline · Last updated: 2026-11-26

## 1. What it is

DevFlow is an AI-powered project and team management web app for individual developers and small software teams. It combines planning, task tracking, collaboration, progress reporting and permission-controlled AI assistance.

## 2. Problems solved

| User                 | Need                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| Individual developer | Organize projects, break broad goals into tasks, see deadlines and progress                           |
| Small team           | Shared boards, clear ownership and priority, change history, early warning on blocked or overdue work |

## 3. Goals

1. Core project management works with no AI provider configured.
2. AI output is a proposal. Users approve every AI write.
3. Workspace isolation and roles are enforced on the server.
4. Delivery in small, tested vertical slices.
5. Portfolio quality: clean Git history, tests, CI, deployment, docs.
6. $0 development cost where possible (free-tier limits can change).

## 4. Features by release

### Release 1 — Core (units U0–U11)

- Sign up, sign in, sign out, basic profile
- Workspaces, invitation links, roles: Owner, Admin, Member, Viewer
- Projects: create, edit, archive, search, filter
- Tasks: title, description, status, priority, assignee, due date, labels, subtasks
- Kanban board with drag-and-drop
- Comments and activity history
- Dashboard and basic progress metrics
- AI project breakdown with schema-validated, editable proposals
- Mock AI provider, plus optional Anthropic provider
- Tests, CI, deployment, documentation

### Release 2 — Collaboration and planning

Notifications and inbox, mentions, milestone management, task dependencies, saved views, calendar/timeline, workload planning, project-level membership if needed, optional real-time updates.

### Release 3 — Advanced AI

Project-aware assistant, task refinement and acceptance criteria, weekly summaries, risk insights, agent action proposals, evaluation dataset.

## 5. Out of scope for Release 1

Microservices, Kubernetes, native mobile apps, billing, enterprise SSO, custom auth, vector database/RAG, custom WebSockets, autonomous AI writes.

## 6. Core user journey

Register → create workspace → invite member → create project → create and assign task → move it on the board → comment → generate an AI breakdown → edit and approve it.

## 7. Release 1 definition of done

- [ ] Users can register, sign in and manage workspace members
- [ ] Roles and workspace isolation are enforced server-side
- [ ] Projects, tasks, Kanban, comments and activity history work
- [ ] Dashboard metrics come from stored data
- [ ] AI breakdown returns validated proposals using the mock provider
- [ ] A real provider can be configured without changing business logic
- [ ] AI writes require confirmation and re-authorization
- [ ] App is usable with AI disabled
- [ ] Critical flows have automated tests; CI passes
- [ ] Deployed; README covers setup, architecture, limitations, screenshots

## 8. Risks

| Risk                    | Mitigation                              |
| ----------------------- | --------------------------------------- |
| Scope growth            | Finish Release 1 first                  |
| AI cost or quota        | Mock provider, adapter, usage tracking  |
| Misleading AI output    | Zod validation and human review         |
| Cross-workspace leakage | Central policies and negative tests     |
| Agent changes too much  | Small tasks, review diffs, commit often |
| 8 GB RAM laptop         | Managed DB, no local LLMs, few services |

## 9. Planning decisions

The source plan and stack documents left these open or inconsistent. These are **proposed defaults**; change them here first if you disagree.

| #   | Issue                                                                  | Decision                                                                             |
| --- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| D1  | AI breakdown (R1) outputs milestones, but milestones were listed in R2 | R1 has a minimal `Milestone` (name, order). Dates, progress and management UI are R2 |
| D2  | Subtasks were both in R1 and "if time permits"                         | In R1, one level deep                                                                |
| D3  | Single vs. multiple assignees                                          | Single `assigneeId` in R1                                                            |
| D4  | No email service for invitations                                       | Expiring, single-use invite link, copied by an Owner/Admin                           |
| D5  | "Member edits projects within policy" was undefined                    | Members edit projects they created                                                   |
| D6  | Notifications are R2 but sat before release (Phase 10)                 | U10 splits: polish is R1, notifications are R2                                       |
| D7  | Agent and summaries are R3 but sat in Phase 9                          | R1 builds only the Anthropic adapter; the rest moves to R3                           |
| D8  | Task statuses were not named                                           | `BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`                                |
| D9  | Workspace deletion conflicts with keeping activity history             | Soft delete the workspace (`deletedAt`); hide it from all queries                    |
