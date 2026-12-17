"use server";

import { revalidatePath } from "next/cache";

import { requireSession } from "@/lib/session";

import {
  createProject,
  updateProject,
  archiveProject,
  deleteProject,
  getProjectsForWorkspace,
  getProjectForWorkspace,
  ProjectSummary,
} from "./project-service";

export type ProjectActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  projectId?: string;
};

export type ProjectFormValues = {
  name: string;
  description?: string;
  dueDate?: string;
  status?: "ACTIVE" | "ARCHIVED";
};

export async function createProjectAction(
  workspaceId: string,
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  void _previousState;
  const session = await requireSession();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;
  const dueDateStr = formData.get("dueDate") as string | null;
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;

  if (!name.trim()) {
    return { status: "error", message: "Project name is required." };
  }

  const result = await createProject(session.user.id, workspaceId, name, description, dueDate);

  if (!result.ok) return { status: "error", message: "Failed to create project." };

  revalidatePath(`/workspaces/${workspaceId}/projects`);
  return {
    status: "success",
    message: "Project created.",
    projectId: (result as { project?: { id: string } }).project?.id,
  };
}

export async function updateProjectAction(
  workspaceId: string,
  projectId: string,
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  void _previousState;
  const session = await requireSession();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;
  const dueDateStr = formData.get("dueDate") as string | null;
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;
  const status = formData.get("status") as string | undefined;

  if (!name.trim()) {
    return { status: "error", message: "Project name is required." };
  }

  const result = await updateProject(
    session.user.id,
    workspaceId,
    projectId,
    name,
    description,
    dueDate,
    status as "ACTIVE" | "ARCHIVED",
  );

  if (!result.ok) return { status: "error", message: "Failed to update project." };

  revalidatePath(`/workspaces/${workspaceId}/projects`);
  return {
    status: "success",
    message: "Project updated.",
    projectId,
  };
}

export async function archiveProjectAction(
  workspaceId: string,
  projectId: string,
  _previousState: ProjectActionState,
): Promise<ProjectActionState> {
  void _previousState;
  const session = await requireSession();

  await archiveProject(session.user.id, workspaceId, projectId);

  revalidatePath(`/workspaces/${workspaceId}/projects`);
  return {
    status: "success",
    message: "Project archived.",
    projectId,
  };
}

export async function deleteProjectAction(
  workspaceId: string,
  projectId: string,
  _previousState: ProjectActionState,
): Promise<ProjectActionState> {
  void _previousState;
  const session = await requireSession();

  await deleteProject(session.user.id, workspaceId, projectId);

  revalidatePath(`/workspaces/${workspaceId}/projects`);
  return {
    status: "success",
    message: "Project deleted.",
    projectId,
  };
}

export async function getProjectsAction(
  workspaceId: string,
): Promise<{ projects: ProjectSummary[]; error?: string }> {
  try {
    const session = await requireSession();
    const projects = await getProjectsForWorkspace(session.user.id, workspaceId);
    return { projects };
  } catch {
    return { projects: [], error: "Failed to load projects." };
  }
}

export async function getProjectAction(
  workspaceId: string,
  projectId: string,
): Promise<{ project: ProjectSummary | null; error?: string }> {
  try {
    const session = await requireSession();
    const project = await getProjectForWorkspace(session.user.id, workspaceId, projectId);
    return { project };
  } catch {
    return { project: null, error: "Failed to load project." };
  }
}
