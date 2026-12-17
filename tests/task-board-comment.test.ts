import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AuthorizationError } from "@/lib/errors";
import { createComment, updateTask } from "@/modules/tasks/task-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);

const userId = "u66-member";
const viewerId = "u66-viewer";
const workspaceId = "u66-workspace";
const projectId = "u66-project";
const taskId = "u66-task";

describe.skipIf(!canRunDatabaseTests)("Board and comment tests", () => {
  beforeAll(async () => {
    await db.task.deleteMany({ where: { project: { workspaceId } } });
    await db.comment.deleteMany({ where: { taskId } });
    await db.project.deleteMany({ where: { workspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });

    await db.user.createMany({
      data: [
        { id: userId, name: "U6.6 Member", email: "u66-member@devflow.local" },
        { id: viewerId, name: "U6.6 Viewer", email: "u66-viewer@devflow.local" },
      ],
    });
    await db.workspace.create({
      data: { id: workspaceId, name: "U6.6 Workspace", slug: "u66-workspace" },
    });
    await db.workspaceMember.createMany({
      data: [
        { workspaceId, userId, role: "MEMBER" },
        { workspaceId, userId: viewerId, role: "VIEWER" },
      ],
    });
    await db.project.create({
      data: { id: projectId, name: "U6.6 Project", workspaceId, createdById: userId },
    });
    await db.task.create({
      data: {
        id: taskId,
        projectId,
        title: "U6.6 Task",
        status: "TODO",
        priority: "MEDIUM",
        position: 0,
        createdById: userId,
      },
    });
  });

  afterAll(async () => {
    await db.task.deleteMany({ where: { project: { workspaceId } } });
    await db.comment.deleteMany({ where: { taskId } });
    await db.project.deleteMany({ where: { workspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });
    await db.$disconnect();
  });

  it("persists a task status change when dragged between columns", async () => {
    const result = await updateTask(
      userId,
      workspaceId,
      taskId,
      "U6.6 Task",
      null,
      "IN_PROGRESS",
      "MEDIUM",
      "FEATURE",
      null,
      null,
      0,
    );

    expect(result.ok).toBe(true);

    const task = await db.task.findUnique({ where: { id: taskId } });
    expect(task?.status).toBe("IN_PROGRESS");
  });

  it("persists a task position change when reordered within a column", async () => {
    const result = await updateTask(
      userId,
      workspaceId,
      taskId,
      "U6.6 Task",
      null,
      "IN_PROGRESS",
      "MEDIUM",
      "FEATURE",
      null,
      null,
      2,
    );

    expect(result.ok).toBe(true);

    const task = await db.task.findUnique({ where: { id: taskId } });
    expect(task?.position).toBe(2);
  });

  it("denies comment creation for Viewers", async () => {
    await expect(createComment(viewerId, workspaceId, taskId, "A comment")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
  });

  it("creates a comment for Members", async () => {
    const result = await createComment(userId, workspaceId, taskId, "A comment");

    expect(result.ok).toBe(true);
    expect(result.comment.content).toBe("A comment");
    expect(result.comment.userId).toBe(userId);
    expect(result.comment.workspaceId).toBe(workspaceId);

    await db.comment.delete({ where: { id: result.comment.id } });
  });

  it("validates comment content is required", async () => {
    await expect(createComment(userId, workspaceId, taskId, "")).rejects.toThrow();
  });
});

if (!canRunDatabaseTests) {
  console.warn(
    "Board and comment tests skipped: set DATABASE_URL to a migrated PostgreSQL test database.",
  );
}
