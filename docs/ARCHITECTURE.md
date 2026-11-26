# DevFlow — Architecture Context

> Last updated: 2026-11-26

## 1. Style

Modular monolith: one Next.js app, one PostgreSQL database. No separate Express/NestJS backend unless a concrete need appears (record it as an ADR).

## 2. Stack

| Area               | Choice                                             |
| ------------------ | -------------------------------------------------- |
| Language           | TypeScript (strict)                                |
| Framework          | Next.js App Router, React                          |
| UI                 | Tailwind CSS, shadcn/ui, Radix, Lucide             |
| Forms / validation | React Hook Form, Zod                               |
| Data               | PostgreSQL (Neon or Supabase), Prisma              |
| Auth               | Better Auth + app-level RBAC                       |
| Client data        | TanStack Query (only where needed), TanStack Table |
| Charts / DnD       | Recharts, dnd-kit                                  |
| AI                 | Provider adapter; mock + optional Anthropic SDK    |
| Tests              | Vitest, Testing Library, Playwright                |
| Tooling            | pnpm, ESLint, Prettier, GitHub Actions             |
| Hosting            | Vercel or equivalent                               |

Use current stable releases at setup, pin them in the lockfile, and follow the docs for the installed version. Verify Better Auth and Prisma compatibility before U3.

## 3. Layers

```text
Browser
  └─ UI (Server Components; Client Components for interaction)
       └─ Server Actions / Route Handlers   (parse input, get session)
            └─ Services                     (authorize, business rules, transactions)
                 ├─ Repositories → Prisma → PostgreSQL
                 ├─ LLM adapter → Mock | Anthropic
                 └─ Object storage (later)
```

Dependencies point downward only. UI never imports Prisma. Services never import React. Only the adapter imports a vendor SDK.

## 4. Folder structure

```text
src/
  app/
    (marketing)/
    (auth)/sign-in, sign-up
    (app)/workspaces/[workspaceId]/
      overview/  projects/[projectId]/{overview,board,list,settings}
      members/  analytics/  ai/  inbox/
    api/
  modules/
    auth/  workspaces/  projects/  tasks/  comments/
    activity/  analytics/  notifications/  ai/
      components/      # UI for this domain
      schemas.ts       # Zod input schemas
      actions.ts       # Server Actions
      service.ts       # business logic
      repository.ts    # data access
      policy.ts        # authorization rules
  components/ui/       # shared primitives
  lib/                 # db, env, errors, logger
prisma/                # schema, migrations, seed
tests/e2e/
docs/
```

## 5. Request flow for a mutation

1. Action receives input and parses it with Zod.
2. Reads the user from the server session.
3. Service loads the resource and resolves its workspace.
4. Policy checks the membership role.
5. Service writes data and activity in one transaction.
6. Returns a typed result; UI revalidates.

## 6. Data model (Release 1)

| Entity                 | Key fields                                                                                                             | Notes                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| User, Session, Account | auth-managed                                                                                                           | Better Auth schema                               |
| Workspace              | name, slug, deletedAt?                                                                                                 | Tenant boundary                                  |
| WorkspaceMember        | workspaceId, userId, role                                                                                              | Unique (workspaceId, userId)                     |
| Invitation             | workspaceId, role, tokenHash, expiresAt, usedAt                                                                        | Store the hash only                              |
| Project                | workspaceId, name, description, status, dates, createdById                                                             | Archive, don't delete                            |
| Milestone              | projectId, name, position                                                                                              | Minimal in R1                                    |
| Task                   | projectId, parentId?, milestoneId?, title, description, status, priority, position, assigneeId?, createdById, dueDate? | Index (projectId, status), (assigneeId, dueDate) |
| Label, TaskLabel       | workspaceId, name, color                                                                                               |                                                  |
| Comment                | taskId, authorId, body                                                                                                 |                                                  |
| Activity               | workspaceId, projectId?, actorId, type, metadata                                                                       | Append-only; no cascade delete                   |
| AiRun                  | workspaceId, userId, type, status, model, tokens, latencyMs                                                            | No sensitive prompt text                         |
| AiProposal             | aiRunId, projectId, payload, status                                                                                    | pending, approved, rejected                      |

Later: ProjectMember, TaskDependency, Notification, Attachment, TaskAssignee.

Rules: one ID style (UUID or cuid), `createdAt`/`updatedAt`, UTC timestamps, foreign keys, workspace scope on every record directly or through an enforced parent. An assignee must be a member of the same workspace.

Enums:

- Role: `OWNER`, `ADMIN`, `MEMBER`, `VIEWER`
- TaskStatus: `BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`
- Priority: `LOW`, `MEDIUM`, `HIGH`, `URGENT`

## 7. Authorization matrix

| Action                               | Owner | Admin | Member | Viewer |
| ------------------------------------ | :---: | :---: | :----: | :----: |
| View workspace content               |   ✓   |   ✓   |   ✓    |   ✓    |
| Workspace settings                   |   ✓   |   ✓   |   –    |   –    |
| Manage members                       |   ✓   |   ✓   |   –    |   –    |
| Create project                       |   ✓   |   ✓   |   ✓    |   –    |
| Edit/archive project                 |   ✓   |   ✓   |  own   |   –    |
| Create/update task                   |   ✓   |   ✓   |   ✓    |   –    |
| Delete task                          |   ✓   |   ✓   |  own   |   –    |
| Comment                              |   ✓   |   ✓   |   ✓    |   –    |
| Generate/approve AI proposal         |   ✓   |   ✓   |   ✓    |   –    |
| Delete workspace, transfer ownership |   ✓   |   –   |   –    |   –    |

"own" = created by that user. Task deletion is a proposed default. Admins cannot change or remove an Owner, or grant Owner. A workspace always keeps at least one Owner.

## 8. AI architecture

```ts
interface LlmProvider {
  generateStructured<T>(input: {
    systemPrompt: string;
    userPrompt: string;
    schema: unknown;
  }): Promise<{
    data: T;
    usage?: { inputTokens?: number; outputTokens?: number };
    model?: string;
  }>;
}
```

Flow: authorize → send minimal context → provider → Zod validation → save proposal → user edits/approves → **re-authorize** → create through task services → log activity.

- Providers: `MockLlmProvider` (default, deterministic), `AnthropicLlmProvider` (optional)
- Timeouts, bounded retries, usage and latency logging, clear disabled state
- Model output is untrusted; the model never gets SQL, file paths or open URLs
- Tool registry (R3): `list_project_tasks`, `get_project_summary`, `propose_task_creation`, `propose_task_update`
- Risk facts come from deterministic rules; AI only explains them
- No RAG until a real search need exists; authorize before retrieval

## 9. Security baseline

- HTTP-only secure session cookies; library-managed password hashing
- Server-side session, membership and role checks on every protected operation
- Zod on all untrusted input; safe error messages
- Rate limits on sign-in, invitations and AI endpoints before launch
- CSRF/origin protection, secure headers, HTTPS
- Secrets only in `.env.local` or host settings; never `NEXT_PUBLIC_`
- Hiding a button is not authorization

## 10. Environments

Local, preview, production.

```dotenv
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
AI_PROVIDER=mock
AI_MODEL=
ANTHROPIC_API_KEY=
NEXT_PUBLIC_APP_URL=
```

## 11. Real-time

Start with mutations and revalidation. Add polling or managed real-time only if the experience needs it.

## 12. Decision records

Add important choices to `docs/decisions/NNNN-title.md`: context, decision, consequences.
