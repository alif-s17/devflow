import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);

const userAId = "u26-user-a";
const userBId = "u26-user-b";
const workspaceAId = "u26-workspace-a";
const workspaceBId = "u26-workspace-b";
const projectAId = "u26-project-a";
let databaseConnected = false;

describe.skipIf(!canRunDatabaseTests)("database schema", () => {
  beforeAll(async () => {
    await db.$connect();
    databaseConnected = true;
    await db.task.deleteMany({ where: { projectId: projectAId } });
    await db.project.deleteMany({ where: { id: projectAId } });
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceAId, workspaceBId] } },
    });
    await db.workspace.deleteMany({
      where: { id: { in: [workspaceAId, workspaceBId] } },
    });
    await db.user.deleteMany({ where: { id: { in: [userAId, userBId] } } });

    await db.user.createMany({
      data: [
        { id: userAId, name: "U2.6 User A", email: "u26-a@devflow.local" },
        { id: userBId, name: "U2.6 User B", email: "u26-b@devflow.local" },
      ],
    });
    await db.workspace.createMany({
      data: [
        { id: workspaceAId, name: "U2.6 Workspace A", slug: "u26-a" },
        { id: workspaceBId, name: "U2.6 Workspace B", slug: "u26-b" },
      ],
    });
    await db.workspaceMember.createMany({
      data: [
        { workspaceId: workspaceAId, userId: userAId, role: "OWNER" },
        { workspaceId: workspaceBId, userId: userBId, role: "OWNER" },
      ],
    });
    await db.project.create({
      data: {
        id: projectAId,
        workspaceId: workspaceAId,
        name: "U2.6 Project",
        createdById: userAId,
      },
    });
  });

  afterAll(async () => {
    if (!databaseConnected) {
      await db.$disconnect();
      return;
    }

    await db.task.deleteMany({ where: { projectId: projectAId } });
    await db.project.deleteMany({ where: { id: projectAId } });
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceAId, workspaceBId] } },
    });
    await db.workspace.deleteMany({
      where: { id: { in: [workspaceAId, workspaceBId] } },
    });
    await db.user.deleteMany({ where: { id: { in: [userAId, userBId] } } });
    await db.$disconnect();
  });

  it("keeps project and task reads scoped to the workspace", async () => {
    await db.task.create({
      data: {
        id: "u26-task-parent",
        projectId: projectAId,
        title: "Parent task",
        createdById: userAId,
        assigneeId: userAId,
      },
    });

    const workspaceAProjects = await db.project.findMany({
      where: { workspaceId: workspaceAId },
      include: { tasks: true },
    });
    const workspaceBProjects = await db.project.findMany({
      where: { workspaceId: workspaceBId },
    });

    expect(workspaceAProjects).toHaveLength(1);
    expect(workspaceAProjects[0]?.tasks).toHaveLength(1);
    expect(workspaceBProjects).toHaveLength(0);
  });

  it("applies task defaults and supports one-level subtask relations", async () => {
    const childTask = await db.task.create({
      data: {
        id: "u26-task-child",
        projectId: projectAId,
        parentId: "u26-task-parent",
        title: "Child task",
        createdById: userAId,
      },
      include: { parent: true },
    });

    expect(childTask.status).toBe("TODO");
    expect(childTask.priority).toBe("MEDIUM");
    expect(childTask.parent?.id).toBe("u26-task-parent");
  });

  it("enforces unique workspace slugs and membership pairs", async () => {
    await expect(
      db.workspace.create({
        data: { name: "Duplicate slug", slug: "u26-a" },
      }),
    ).rejects.toMatchObject({ code: "P2002" });

    await expect(
      db.workspaceMember.create({
        data: { workspaceId: workspaceAId, userId: userAId },
      }),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});

if (!canRunDatabaseTests) {
  console.warn(
    "Database integration tests skipped: set DATABASE_URL to a migrated PostgreSQL test database.",
  );
}
