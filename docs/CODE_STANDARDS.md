# DevFlow — Code Standards

> Applies to humans and coding agents. Last updated: 2026-11-26

## 1. TypeScript

- `strict: true`. No `any`; use `unknown` and narrow.
- No `@ts-ignore`. `@ts-expect-error` only with a reason.
- Derive types from Zod (`z.infer`) and Prisma; don't duplicate them.
- Named exports, except where Next.js requires a default export.

## 2. Naming

| Item                 | Style               | Example           |
| -------------------- | ------------------- | ----------------- |
| Files, folders       | kebab-case          | `task-card.tsx`   |
| Components, types    | PascalCase          | `TaskCard`        |
| Functions, variables | camelCase           | `createTask`      |
| Constants            | UPPER_SNAKE_CASE    | `MAX_PAGE_SIZE`   |
| Booleans             | is/has/can          | `canEditTask`     |
| DB models            | PascalCase singular | `WorkspaceMember` |

## 3. Structure

- Organize by domain under `src/modules/` (see ARCHITECTURE.md).
- One responsibility per file; consider splitting above ~200 lines.
- Import another module through its service or exported types, never its repository.

## 4. React and Next.js

- Server Components by default; `"use client"` only on interactive leaves.
- No business rules or database calls in components.
- Every data view has loading, empty, error and success states.
- Forms: React Hook Form + the same Zod schema the server uses.
- Treat every Server Action as a public endpoint.

## 5. Server code

Order is fixed: **parse → authenticate → authorize → execute → record**.

```ts
export async function updateTaskStatus(userId: string, input: unknown) {
  const { taskId, status } = updateStatusSchema.parse(input);
  const task = await taskRepository.findWithWorkspace(taskId);
  if (!task) throw new NotFoundError("Task");
  await requirePermission(userId, task.project.workspaceId, "task:update");

  return db.$transaction(async (tx) => {
    const updated = await taskRepository.setStatus(tx, taskId, status);
    await activityService.record(tx, {
      actorId: userId,
      type: "task.status_changed",
      taskId,
    });
    return updated;
  });
}
```

- `userId` comes from the session, never from the request body or model output.
- Return "not found" for resources in workspaces the user cannot access.
- Actions return `{ ok: true, data } | { ok: false, error: { code, message } }`.
- Log details server-side; never send stack traces to users.

## 6. Database

- Every schema change has a committed migration. Never edit an applied one.
- Workspace-scope every query on tenant data.
- Paginate task and activity lists; select only needed fields; avoid N+1.
- Use transactions for writes that must succeed together.

## 7. AI code

- Services depend on `LlmProvider`, never a vendor SDK.
- Validate all model output and tool arguments with Zod; cap array and string lengths.
- Put user content in clearly delimited prompt sections; treat it as data.
- Keep prompts in `modules/ai/prompts/` with a version identifier.
- Set timeouts and a retry limit. Tests use the mock only.

## 8. Testing

| Level       | Tool             | Covers                                       |
| ----------- | ---------------- | -------------------------------------------- |
| Unit        | Vitest           | Policies, status rules, progress, AI parsing |
| Integration | Vitest + test DB | Services, scoped queries, approval flow      |
| Component   | Testing Library  | Forms, dialogs, states                       |
| E2E         | Playwright       | Critical journeys                            |

- Every permission needs an **allowed** and a **denied** test.
- Bug fixes start with a failing test.
- Never delete or weaken a test to get a pass.

## 9. Required checks before merge

Suggested scripts to define in U0:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e   # relevant smoke tests, once they exist
```

## 10. Git

- Branches: `feat/…`, `fix/…`, `docs/…`; `main` stays deployable.
- Conventional commits: `feat(tasks): add status transitions`
- One logical change per commit. No secrets, no generated noise.

## 11. Dependencies

State why, check maintenance and licence, and prefer what the stack already has.

## 12. Review checklist

- [ ] Input validated on the server
- [ ] Authorization checked and denial tested
- [ ] Queries workspace-scoped
- [ ] UI states and keyboard access covered
- [ ] Checks run, results reported truthfully
- [ ] Docs and PROGRESS_TRACKER.md updated
