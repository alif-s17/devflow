"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/session";
import {
  createTask,
  updateTask,
  deleteTask,
  getTasksForProject,
  getTasksForWorkspace,
  getTaskById,
  createComment,
  getCommentsForTask,
  getActivitiesForTask,
  getDashboardMetrics,
} from "./task-service";

export type TaskActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  taskId?: string;
};

export async function createTaskAction(
  workspaceId: string,
  projectId: string,
  _previousState: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  void _previousState;
  const session = await requireSession();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string | null;
  const status =
    (formData.get("status") as "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE") || "TODO";
  const priority = (formData.get("priority") as "LOW" | "MEDIUM" | "HIGH" | "URGENT") || "MEDIUM";
  const label = (formData.get("label") as "FEATURE" | "BUG" | "CHORE" | "DOCS") || "FEATURE";
  const assigneeId = (formData.get("assigneeId") as string) || null;
  const dueDateStr = formData.get("dueDate") as string | null;
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;
  const parentId = (formData.get("parentId") as string) || null;

  if (!title || !title.trim()) {
    return { status: "error", message: "Task title is required." };
  }

  try {
    const result = await createTask(
      session.user.id,
      workspaceId,
      projectId,
      title,
      description,
      status,
      priority,
      label,
      assigneeId,
      dueDate,
      parentId,
    );

    if (!result.ok) return { status: "error", message: "Failed to create task." };

    revalidatePath(`/workspaces/${workspaceId}/board`);
    revalidatePath(`/workspaces/${workspaceId}/list`);
    return {
      status: "success",
      message: "Task created.",
      taskId: result.task.id,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create task.";
    return { status: "error", message };
  }
}

export async function updateTaskAction(
  workspaceId: string,
  taskId: string,
  _previousState: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  void _previousState;
  const session = await requireSession();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string | null;
  const status =
    (formData.get("status") as "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE") || "TODO";
  const priority = (formData.get("priority") as "LOW" | "MEDIUM" | "HIGH" | "URGENT") || "MEDIUM";
  const label = (formData.get("label") as "FEATURE" | "BUG" | "CHORE" | "DOCS") || "FEATURE";
  const assigneeId = (formData.get("assigneeId") as string) || null;
  const dueDateStr = formData.get("dueDate") as string | null;
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;
  const positionStr = formData.get("position") as string | null;
  const position = positionStr ? Number(positionStr) : undefined;

  if (!title || !title.trim()) {
    return { status: "error", message: "Task title is required." };
  }

  try {
    const result = await updateTask(
      session.user.id,
      workspaceId,
      taskId,
      title,
      description,
      status,
      priority,
      label,
      assigneeId,
      dueDate,
      position,
    );

    if (!result.ok) return { status: "error", message: "Failed to update task." };

    revalidatePath(`/workspaces/${workspaceId}/board`);
    revalidatePath(`/workspaces/${workspaceId}/list`);
    return {
      status: "success",
      message: "Task updated.",
      taskId,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update task.";
    return { status: "error", message };
  }
}

export async function deleteTaskAction(
  workspaceId: string,
  taskId: string,
  _previousState: TaskActionState,
): Promise<TaskActionState> {
  void _previousState;
  const session = await requireSession();

  try {
    await deleteTask(session.user.id, workspaceId, taskId);

    revalidatePath(`/workspaces/${workspaceId}/board`);
    revalidatePath(`/workspaces/${workspaceId}/list`);
    return {
      status: "success",
      message: "Task deleted.",
      taskId,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete task.";
    return { status: "error", message };
  }
}

export async function getTasksWorkspaceAction(
  workspaceId: string,
  filters?: {
    status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    search?: string;
    limit?: number;
    page?: number;
  },
) {
  try {
    const session = await requireSession();
    const { tasks, total } = await getTasksForWorkspace(session.user.id, workspaceId, filters);
    return { tasks, total };
  } catch {
    return { tasks: [], total: 0, error: "Failed to load tasks." };
  }
}

export async function getTaskAction(workspaceId: string, taskId: string) {
  try {
    const session = await requireSession();
    const task = await getTaskById(session.user.id, workspaceId, taskId);
    return { task };
  } catch {
    return { task: null };
  }
}

export async function createCommentAction(
  workspaceId: string,
  taskId: string,
  _previousState: { status: "idle" | "success" | "error"; message?: string },
  formData: FormData,
) {
  void _previousState;
  const session = await requireSession();

  const content = formData.get("content") as string;

  if (!content || !content.trim()) {
    return { status: "error", message: "Comment content is required." };
  }

  try {
    const result = await createComment(session.user.id, workspaceId, taskId, content);

    if (!result.ok) return { status: "error", message: "Failed to create comment." };

    revalidatePath(`/workspaces/${workspaceId}/board`);
    return { status: "success", message: "Comment added." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create comment.";
    return { status: "error", message };
  }
}

export async function getCommentsAction(workspaceId: string, taskId: string) {
  try {
    const session = await requireSession();
    const comments = await getCommentsForTask(session.user.id, workspaceId, taskId);
    return { comments };
  } catch {
    return { comments: [], error: "Failed to load comments." };
  }
}

export async function getActivitiesAction(workspaceId: string, taskId: string) {
  try {
    const session = await requireSession();
    const activities = await getActivitiesForTask(session.user.id, workspaceId, taskId);
    return { activities };
  } catch {
    return { activities: [], error: "Failed to load activities." };
  }
}

export async function getDashboardMetricsAction(workspaceId: string) {
  try {
    const session = await requireSession();
    const metrics = await getDashboardMetrics(session.user.id, workspaceId);
    return { ok: true, metrics };
  } catch {
    return { ok: false, error: "Failed to load dashboard metrics." };
  }
}

export async function getOverdueTasksAction(
  workspaceId: string,
  filters?: {
    status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    search?: string;
    limit?: number;
    page?: number;
  },
) {
  try {
    const session = await requireSession();
    const { tasks, total } = await getTasksForWorkspace(session.user.id, workspaceId, {
      ...filters,
      dueDateFilter: "overdue",
    });
    return { tasks, total };
  } catch {
    return { tasks: [], total: 0, error: "Failed to load overdue tasks." };
  }
}

export async function getUpcomingTasksAction(
  workspaceId: string,
  filters?: {
    status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    search?: string;
    limit?: number;
    page?: number;
  },
) {
  try {
    const session = await requireSession();
    const { tasks, total } = await getTasksForWorkspace(session.user.id, workspaceId, {
      ...filters,
      dueDateFilter: "upcoming",
    });
    return { tasks, total };
  } catch {
    return { tasks: [], total: 0, error: "Failed to load upcoming tasks." };
  }
}

export async function getMyTasksAction(
  workspaceId: string,
  filters?: {
    status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    search?: string;
    limit?: number;
    page?: number;
  },
) {
  try {
    const session = await requireSession();
    const { tasks, total } = await getTasksForWorkspace(session.user.id, workspaceId, {
      ...filters,
      assigneeId: session.user.id,
    });
    return { tasks, total };
  } catch {
    return { tasks: [], total: 0, error: "Failed to load tasks." };
  }
}

export async function getTeamWorkloadAction(workspaceId: string) {
  try {
    const session = await requireSession();
    const { tasks } = await getTasksForWorkspace(session.user.id, workspaceId, { limit: 500 });
    return { tasks };
  } catch {
    return { tasks: [], error: "Failed to load workload." };
  }
}
