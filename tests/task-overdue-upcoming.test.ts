import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { getTasksForWorkspace } from "@/modules/tasks/task-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);

const userId = "u73-member";
const workspaceId = "u73-workspace";
const otherWorkspaceId = "u73-other-workspace";
const projectId = "u73-project";
const otherProjectId = "u73-other-project";

describe.skipIf(!canRunDatabaseTests)("Overdue and upcoming tasks", () => {
  beforeAll(async () => {
    await db.task.deleteMany({ where: { project: { workspaceId: projectId } } });
    await db.task.deleteMany({ where: { project: { workspaceId: otherProjectId } } });
    await db.comment.deleteMany({ where: { task: { projectId: projectId } } });
    await db.comment.deleteMany({ where: { task: { projectId: otherProjectId } } });
    await db.project.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspace.deleteMany({ where: { id: { in: [workspaceId, otherWorkspaceId] } } });
    await db.user.deleteMany({ where: { id: { in: [userId] } } });

    await db.user.create({
      data: { id: userId, name: "U7.3 Member", email: "u73-member@devflow.local" },
    });
    await db.workspace.create({
      data: { id: workspaceId, name: "U7.3 Workspace", slug: "u73-workspace" },
    });
    await db.workspace.create({
      data: { id: otherWorkspaceId, name: "U7.3 Other Workspace", slug: "u73-other-workspace" },
    });
    await db.workspaceMember.createMany({
      data: [
        { workspaceId, userId, role: "MEMBER" },
        { workspaceId: otherWorkspaceId, userId, role: "MEMBER" },
      ],
    });
    await db.project.create({
      data: { id: projectId, name: "U7.3 Project", workspaceId, createdById: userId },
    });
    await db.project.create({
      data: {
        id: otherProjectId,
        name: "U7.3 Other Project",
        workspaceId: otherWorkspaceId,
        createdById: userId,
      },
    });

    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await db.task.createMany({
      data: [
        {
          projectId,
          title: "Overdue",
          status: "TODO",
          priority: "MEDIUM",
          dueDate: twoDaysAgo,
          createdById: userId,
        },
        {
          projectId,
          title: "Upcoming",
          status: "TODO",
          priority: "MEDIUM",
          dueDate: twoDaysFromNow,
          createdById: userId,
        },
        {
          projectId,
          title: "Later",
          status: "TODO",
          priority: "MEDIUM",
          dueDate: thirtyDaysFromNow,
          createdById: userId,
        },
        {
          projectId,
          title: "Done overdue",
          status: "DONE",
          priority: "MEDIUM",
          dueDate: twoDaysAgo,
          createdById: userId,
        },
        {
          projectId,
          title: "No due date",
          status: "TODO",
          priority: "MEDIUM",
          createdById: userId,
        },
        {
          projectId: otherProjectId,
          title: "Other workspace task",
          status: "TODO",
          priority: "URGENT",
          dueDate: twoDaysAgo,
          createdById: userId,
        },
      ],
    });
  });

  afterAll(async () => {
    await db.task.deleteMany({ where: { project: { workspaceId: projectId } } });
    await db.task.deleteMany({ where: { project: { workspaceId: otherProjectId } } });
    await db.comment.deleteMany({ where: { task: { projectId: projectId } } });
    await db.comment.deleteMany({ where: { task: { projectId: otherProjectId } } });
    await db.project.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspace.deleteMany({ where: { id: { in: [workspaceId, otherWorkspaceId] } } });
    await db.user.deleteMany({ where: { id: { in: [userId] } } });
    await db.$disconnect();
  });

  it("returns overdue tasks only", async () => {
    const result = await getTasksForWorkspace(userId, workspaceId, { dueDateFilter: "overdue" });

    expect(result.total).toBe(1);
    expect(result.tasks.map((t) => t.title)).toEqual(["Overdue"]);
  });

  it("returns upcoming tasks only", async () => {
    const result = await getTasksForWorkspace(userId, workspaceId, { dueDateFilter: "upcoming" });

    expect(result.total).toBe(1);
    expect(result.tasks.map((t) => t.title)).toEqual(["Upcoming"]);
  });

  it("excludes DONE tasks from overdue", async () => {
    const result = await getTasksForWorkspace(userId, workspaceId, { dueDateFilter: "overdue" });

    expect(result.total).toBe(1);
    expect(result.tasks.some((t) => t.title === "Done overdue")).toBe(false);
  });

  it("excludes tasks with no due date from both", async () => {
    const overdue = await getTasksForWorkspace(userId, workspaceId, { dueDateFilter: "overdue" });
    const upcoming = await getTasksForWorkspace(userId, workspaceId, { dueDateFilter: "upcoming" });

    expect(overdue.tasks.some((t) => t.title === "No due date")).toBe(false);
    expect(upcoming.tasks.some((t) => t.title === "No due date")).toBe(false);
  });

  it("scopes results to the requested workspace", async () => {
    const inScope = await getTasksForWorkspace(userId, workspaceId, { dueDateFilter: "overdue" });
    const other = await getTasksForWorkspace(userId, otherWorkspaceId, {
      dueDateFilter: "overdue",
    });

    expect(inScope.total).toBe(1);
    expect(other.total).toBe(1);
    expect(other.tasks.map((t) => t.title)).toEqual(["Other workspace task"]);
  });
});
