import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AuthorizationError } from "@/lib/errors";
import { createTask, getTasksForProject } from "@/modules/tasks/task-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);

const userId = "u58-user";
const viewerId = "u58-viewer";
const workspaceId = "u58-workspace";
const projectId = "u58-project";

describe.skipIf(!canRunDatabaseTests)("Task Validation and Authorization", () => {
  beforeAll(async () => {
    // Setup data
    await db.task.deleteMany({ where: { project: { workspaceId } } });
    await db.project.deleteMany({ where: { workspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });

    await db.user.createMany({
      data: [
        { id: userId, name: "U5.8 Member", email: "u58-member@devflow.local" },
        { id: viewerId, name: "U5.8 Viewer", email: "u58-viewer@devflow.local" },
      ],
    });
    await db.workspace.create({
      data: { id: workspaceId, name: "U5.8 Workspace", slug: "u58-workspace" },
    });
    await db.workspaceMember.createMany({
      data: [
        { workspaceId, userId, role: "MEMBER" },
        { workspaceId, userId: viewerId, role: "VIEWER" },
      ],
    });
    await db.project.create({
      data: { id: projectId, name: "U5.8 Project", workspaceId, createdById: userId },
    });
  });

  afterAll(async () => {
    await db.task.deleteMany({ where: { project: { workspaceId } } });
    await db.project.deleteMany({ where: { workspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });
    await db.$disconnect();
  });

  it("denies task creation for Viewers", async () => {
    await expect(
      createTask(
        viewerId,
        workspaceId,
        projectId,
        "Title",
        null,
        "TODO",
        "MEDIUM",
        "FEATURE",
        null,
        null,
        null,
      ),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("allows task creation for Members", async () => {
    await expect(
      createTask(
        userId,
        workspaceId,
        projectId,
        "Title",
        null,
        "TODO",
        "MEDIUM",
        "FEATURE",
        null,
        null,
        null,
      ),
    ).resolves.toBeDefined();
  });

  it("validates task title is required", async () => {
    await expect(
      createTask(
        userId,
        workspaceId,
        projectId,
        "",
        null,
        "TODO",
        "MEDIUM",
        "FEATURE",
        null,
        null,
        null,
      ),
    ).rejects.toThrow();
  });

  it("allows task viewing for Viewers", async () => {
    await expect(getTasksForProject(viewerId, workspaceId, projectId)).resolves.toBeDefined();
  });
});
