import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { getDashboardMetrics } from "@/modules/tasks/task-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);

const userId = "u71-member";
const workspaceId = "u71-workspace";
const otherWorkspaceId = "u71-other-workspace";
const projectId = "u71-project";
const otherProjectId = "u71-other-project";

describe.skipIf(!canRunDatabaseTests)("Dashboard metrics", () => {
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
      data: { id: userId, name: "U7.1 Member", email: "u71-member@devflow.local" },
    });
    await db.workspace.create({
      data: { id: workspaceId, name: "U7.1 Workspace", slug: "u71-workspace" },
    });
    await db.workspace.create({
      data: { id: otherWorkspaceId, name: "U7.1 Other Workspace", slug: "u71-other-workspace" },
    });
    await db.workspaceMember.createMany({
      data: [
        { workspaceId, userId, role: "MEMBER" },
        { workspaceId: otherWorkspaceId, userId, role: "MEMBER" },
      ],
    });
    await db.project.create({
      data: { id: projectId, name: "U7.1 Project", workspaceId, createdById: userId },
    });
    await db.project.create({
      data: {
        id: otherProjectId,
        name: "U7.1 Other Project",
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
        { projectId, title: "Done 1", status: "DONE", priority: "URGENT", createdById: userId },
        { projectId, title: "Done 2", status: "DONE", priority: "URGENT", createdById: userId },
        {
          projectId,
          title: "In progress",
          status: "IN_PROGRESS",
          priority: "HIGH",
          createdById: userId,
        },
        { projectId, title: "Todo", status: "TODO", priority: "MEDIUM", createdById: userId },
        { projectId, title: "Backlog", status: "BACKLOG", priority: "LOW", createdById: userId },
        {
          projectId,
          title: "In review",
          status: "IN_REVIEW",
          priority: "LOW",
          createdById: userId,
        },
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

  it("counts tasks by status and priority", async () => {
    const metrics = await getDashboardMetrics(userId, workspaceId);

    expect(metrics.totalTasks).toBe(11);
    expect(metrics.byStatus).toEqual({
      BACKLOG: 1,
      TODO: 5,
      IN_PROGRESS: 1,
      IN_REVIEW: 1,
      DONE: 3,
    });
    expect(metrics.byPriority).toEqual({
      LOW: 2,
      MEDIUM: 6,
      HIGH: 1,
      URGENT: 2,
    });
  });

  it("counts overdue and upcoming tasks only for incomplete tasks with due dates", async () => {
    const metrics = await getDashboardMetrics(userId, workspaceId);

    expect(metrics.overdueTasks).toBe(1);
    expect(metrics.upcomingTasks).toBe(1);
  });

  it("scopes metrics to the requested workspace", async () => {
    const inScope = await getDashboardMetrics(userId, workspaceId);
    const otherWorkspace = await getDashboardMetrics(userId, otherWorkspaceId);

    expect(inScope.totalTasks).toBe(11);
    expect(inScope.byPriority.URGENT).toBe(2);

    expect(otherWorkspace.totalTasks).toBe(1);
    expect(otherWorkspace.byStatus).toEqual({
      BACKLOG: 0,
      TODO: 1,
      IN_PROGRESS: 0,
      IN_REVIEW: 0,
      DONE: 0,
    });
    expect(otherWorkspace.byPriority.URGENT).toBe(1);
  });
});
