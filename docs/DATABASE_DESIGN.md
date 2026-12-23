# DevFlow database design

## Scope

U2 establishes the PostgreSQL/Prisma foundation for Release 1. The schema is a
single-tenant-boundary model: every project belongs to a workspace, and every
task belongs to a project. Authorization services must resolve that parent chain
before reading or changing tenant data.

## Current entities

| Entity | Purpose | Important constraints |
| --- | --- | --- |
| `User` | Application identity placeholder before Better Auth integration | Unique email; stable cuid primary key |
| `Workspace` | Tenant boundary | Unique slug; `deletedAt` supports soft deletion |
| `WorkspaceMember` | User membership and role | Composite primary key on `(workspaceId, userId)`; role defaults to `MEMBER` |
| `Invitation` | One-time workspace join link | Stores only a SHA-256 token hash; role, expiry and used timestamp are recorded |
| `Project` | Workspace-scoped work container | Status defaults to `ACTIVE`; creator is retained with `Restrict` deletion |
| `Task` | Project work item | Status defaults to `TODO`; priority defaults to `MEDIUM`; optional assignee, parent and milestone |
| `Milestone` | Project milestone | Ordered by position; cascades when project deleted |
| `AiRun` | AI execution record | Tracks workspace, user, type, status, model, tokens, latency; no prompt text stored |
| `AiProposal` | AI-generated proposal | Links to AiRun and Project; status pending/approved/rejected |

The `Role` enum is `OWNER`, `ADMIN`, `MEMBER`, or `VIEWER`. Task statuses are
`BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, and `DONE`; priorities are `LOW`,
`MEDIUM`, `HIGH`, and `URGENT`.

## Relations and deletion behavior

- Deleting a workspace cascades to memberships and projects.
- Deleting a project cascades to its tasks.
- Deleting a user cascades to memberships, but creator references restrict deletion.
- Deleting a workspace cascades to invitations.
- Deleting an assignee sets `assigneeId` to null.
- Deleting a parent task sets `parentId` to null, preserving the child task.
- A task parent is optional and represents the one-level-subtask feature. Service
  validation must enforce that a parent belongs to the same project and is not
  itself a subtask; the database relation alone cannot express that invariant.

Soft-deleted workspaces remain in the database and must be excluded from normal
workspace selection. The application must not use cascade deletion as a user-facing
workspace deletion operation.

## Indexes

- `WorkspaceMember.userId` supports membership lookup by user.
- `Project(workspaceId, status)` supports workspace project lists and archive filters.
- `Project.createdById` supports creator lookups.
- `Task(projectId, status)` supports board/list queries by project and column.
- `Task(assigneeId, dueDate)` supports My Tasks and due-date queries.
- `Task.parentId` supports subtask lookup.
- `Invitation(workspaceId, expiresAt)` supports workspace invitation expiry queries.

## Migration and seed policy

Committed migrations in `prisma/migrations/` are the source of production schema
changes. Applied migrations must never be edited; later changes receive a new
migration. `pnpm db:migrate` applies committed migrations, while
`pnpm db:seed` is an idempotent development-only fixture command and refuses to
run with `NODE_ENV=production`.

The seed creates one demo user, workspace, owner membership, project, and two
tasks. It is intentionally not a production bootstrap mechanism.

## Test strategy

`tests/database.integration.test.ts` runs against a migrated PostgreSQL database
when `DATABASE_URL` is configured. It verifies workspace-scoped project/task
reads, enum defaults, parent-task relations, workspace slug uniqueness, and the
composite membership key. The suite skips with an explicit message when no
database URL is configured; a configured but unavailable database is a test
failure.

The integration fixture uses dedicated `u26-*` identifiers and cleans them up in
the test lifecycle. It must only run against a disposable development/test
database, never production.

U4.3 invitation integration coverage uses dedicated `u43-*` identifiers and
verifies manager authorization, hashed tokens, one-time acceptance, role
assignment and expiry handling.
