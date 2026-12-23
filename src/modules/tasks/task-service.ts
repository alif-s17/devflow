"use service";

import { db } from "@/lib/db";
import { requirePermission } from "@/modules/auth/require-permission";

export type TaskSummary = {
  id: string;
  projectId: string;
  parentId: string | null;
  title: string;
  description: string | null;
  status: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  position: number;
  assigneeId: string | null;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  assignee?: { id: string; name: string; email: string; image?: string | null } | null;
  createdBy?: { id: string; name: string; email: string };
  label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
  subtasks?: { id: string; title: string; status: string }[] | null;
};

export async function createTask(
  userId: string,
  workspaceId: string,
  projectId: string,
  title: string,
  description: string | null,
  status: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE",
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  label: "FEATURE" | "BUG" | "CHORE" | "DOCS" = "FEATURE",
  assigneeId: string | null,
  dueDate: Date | null,
  parentId: string | null,
) {
  await requirePermission(userId, workspaceId, "task:create");

  // Verify project belongs to workspace
  const project = await db.project.findFirst({
    where: { id: projectId, workspaceId },
  });
  if (!project) throw new Error("Project not found in workspace");

  const task = await db.task.create({
    data: {
      projectId,
      parentId,
      title,
      description,
      status,
      priority,
      label,
      assigneeId,
      dueDate,
      createdById: userId,
    },
    include: {
      assignee: { select: { id: true, name: true, email: true, image: true } },
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });

  // Log activity
  await db.activity.create({
    data: {
      workspaceId,
      projectId,
      taskId: task.id,
      userId,
      type: "TASK_CREATED",
      metadata: { title: task.title, status: task.status },
    },
  });

  return { ok: true as const, task };
}

export async function updateTask(
  userId: string,
  workspaceId: string,
  taskId: string,
  title: string,
  description: string | null,
  status: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE",
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  label: "FEATURE" | "BUG" | "CHORE" | "DOCS" = "FEATURE",
  assigneeId: string | null,
  dueDate: Date | null,
  position?: number,
) {
  await requirePermission(userId, workspaceId, "task:update");

  const existingTask = await db.task.findFirst({
    where: { id: taskId, project: { workspaceId } },
  });
  if (!existingTask) throw new Error("Task not found");

  const task = await db.task.update({
    where: { id: taskId },
    data: {
      title,
      description,
      status,
      priority,
      label,
      assigneeId,
      dueDate,
      ...(position !== undefined ? { position } : {}),
    },
    include: {
      assignee: { select: { id: true, name: true, email: true, image: true } },
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });

  // Log activity
  await db.activity.create({
    data: {
      workspaceId,
      projectId: task.projectId,
      taskId: task.id,
      userId,
      type: "TASK_UPDATED",
      metadata: { title: task.title, status: task.status },
    },
  });

  return { ok: true as const, task };
}

export async function deleteTask(userId: string, workspaceId: string, taskId: string) {
  await requirePermission(userId, workspaceId, "task:delete");

  const existingTask = await db.task.findFirst({
    where: { id: taskId, project: { workspaceId } },
  });
  if (!existingTask) throw new Error("Task not found");

  await db.task.delete({
    where: { id: taskId },
  });

  // Log activity
  await db.activity.create({
    data: {
      workspaceId,
      projectId: existingTask.projectId,
      userId,
      type: "TASK_DELETED",
      metadata: { title: existingTask.title },
    },
  });

  return { ok: true as const };
}

export async function getTasksForProject(
  userId: string,
  workspaceId: string,
  projectId: string,
  filters?: {
    status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    assigneeId?: string | null;
    search?: string;
    limit?: number;
    page?: number;
  },
) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const project = await db.project.findFirst({
    where: { id: projectId, workspaceId },
  });
  if (!project) throw new Error("Project not found");

  const where = {
    projectId,
    ...(filters?.status && { status: filters.status }),
    ...(filters?.priority && { priority: filters.priority }),
    ...(filters?.label && { label: filters.label }),
    ...(filters?.assigneeId && { assigneeId: filters.assigneeId }),
    ...(filters?.search && {
      OR: [{ title: { contains: filters.search } }, { description: { contains: filters.search } }],
    }),
  };

  const page = filters?.page ?? 0;
  const limit = filters?.limit ?? 20;
  const skip = page * limit;

  const [tasks, total] = await Promise.all([
    db.task.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        assignee: { select: { id: true, name: true, email: true, image: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
    }),
    db.task.count({ where }),
  ]);

  return { tasks, total };
}

export async function getTasksForWorkspace(
  userId: string,
  workspaceId: string,
  filters?: {
    status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    assigneeId?: string;
    search?: string;
    dueDateFilter?: "overdue" | "upcoming";
    limit?: number;
    page?: number;
  },
) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const now = new Date();
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

  const where = {
    project: { workspaceId },
    ...(filters?.status && { status: filters.status }),
    ...(filters?.priority && { priority: filters.priority }),
    ...(filters?.label && { label: filters.label }),
    ...(filters?.assigneeId && { assigneeId: filters.assigneeId }),
    ...(filters?.search && {
      OR: [{ title: { contains: filters.search } }, { description: { contains: filters.search } }],
    }),
    ...(filters?.dueDateFilter === "overdue" && {
      dueDate: { lt: now },
      status: { not: { equals: "DONE" as const } },
    }),
    ...(filters?.dueDateFilter === "upcoming" && {
      dueDate: { gte: now, lte: sevenDaysFromNow },
      status: { not: { equals: "DONE" as const } },
    }),
  };

  const page = filters?.page ?? 0;
  const limit = filters?.limit ?? 20;
  const skip = page * limit;

  const [tasks, total] = await Promise.all([
    db.task.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        assignee: { select: { id: true, name: true, email: true, image: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
    }),
    db.task.count({ where }),
  ]);

  return { tasks, total };
}

export async function getDashboardMetrics(userId: string, workspaceId: string) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const now = new Date();
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

  const [tasks, total] = await Promise.all([
    db.task.findMany({
      where: {
        project: { workspaceId },
      },
      select: {
        id: true,
        status: true,
        priority: true,
        dueDate: true,
      },
    }),
    db.task.count({
      where: {
        project: { workspaceId },
      },
    }),
  ]);

  const byStatus: Record<string, number> = {
    BACKLOG: 0,
    TODO: 0,
    IN_PROGRESS: 0,
    IN_REVIEW: 0,
    DONE: 0,
  };
  const byPriority: Record<string, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    URGENT: 0,
  };

  let overdueTasks = 0;
  let upcomingTasks = 0;

  for (const task of tasks) {
    if (task.status in byStatus) {
      byStatus[task.status as keyof typeof byStatus] += 1;
    }
    if (task.priority in byPriority) {
      byPriority[task.priority as keyof typeof byPriority] += 1;
    }
    if (task.dueDate) {
      const due = new Date(task.dueDate);
      const isDone = task.status === "DONE";
      if (!isDone && due < now) {
        overdueTasks += 1;
      }
      if (!isDone && due >= now && due <= sevenDaysFromNow) {
        upcomingTasks += 1;
      }
    }
  }

  return {
    totalTasks: total,
    byStatus,
    byPriority,
    overdueTasks,
    upcomingTasks,
  };
}

export async function getTaskById(userId: string, workspaceId: string, taskId: string) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const task = await db.task.findFirst({
    where: { id: taskId, project: { workspaceId } },
    include: {
      assignee: { select: { id: true, name: true, email: true, image: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      subtasks: {
        include: {
          assignee: { select: { id: true, name: true, email: true, image: true } },
        },
      },
    },
  });

  return task;
}

export async function createComment(
  userId: string,
  workspaceId: string,
  taskId: string,
  content: string,
) {
  await requirePermission(userId, workspaceId, "comment:create");

  const task = await db.task.findFirst({
    where: { id: taskId, project: { workspaceId } },
    select: { id: true, projectId: true },
  });
  if (!task) throw new Error("Task not found");

  if (!content || !content.trim()) throw new Error("Comment content is required.");

  const comment = await db.comment.create({
    data: {
      taskId,
      workspaceId,
      userId,
      content: content.trim(),
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });

  // Log activity
  await db.activity.create({
    data: {
      workspaceId,
      projectId: task.projectId,
      taskId,
      userId,
      type: "COMMENT_CREATED",
      metadata: { content: comment.content },
    },
  });

  return { ok: true as const, comment };
}

export async function getCommentsForTask(userId: string, workspaceId: string, taskId: string) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const task = await db.task.findFirst({
    where: { id: taskId, project: { workspaceId } },
    select: { id: true },
  });
  if (!task) throw new Error("Task not found");

  const comments = await db.comment.findMany({
    where: { taskId, workspaceId },
    orderBy: { createdAt: "asc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });

  return comments;
}

export async function getActivitiesForTask(userId: string, workspaceId: string, taskId: string) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const task = await db.task.findFirst({
    where: { id: taskId, project: { workspaceId } },
    select: { id: true },
  });
  if (!task) throw new Error("Task not found");

  const activities = await db.activity.findMany({
    where: { taskId, workspaceId },
    orderBy: { createdAt: "asc" },
    include: {
      user: { select: { id: true, name: true } },
    },
  });

  return activities;
}
