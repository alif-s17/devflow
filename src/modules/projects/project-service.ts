"use service";

import { db } from "@/lib/db";
import { AuthorizationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/require-permission";

export type ProjectSummary = {
  id: string;
  name: string;
  description: string | null;
  status: "ACTIVE" | "ARCHIVED";
  dueDate: Date | null;
  createdAt: Date;
};

export async function createProject(
  userId: string,
  workspaceId: string,
  name: string,
  description: string | null,
  dueDate: Date | null,
) {
  await requirePermission(userId, workspaceId, "project:create");

  const project = await db.project.create({
    data: {
      name,
      description,
      dueDate,
      workspaceId,
      createdById: userId,
      status: "ACTIVE",
    },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      dueDate: true,
      createdAt: true,
    },
  });

  return { ok: true as const, project };
}

export async function updateProject(
  userId: string,
  workspaceId: string,
  projectId: string,
  name: string,
  description: string | null,
  dueDate: Date | null,
  status: "ACTIVE" | "ARCHIVED",
) {
  await requirePermission(userId, workspaceId, "project:update");

  const project = await db.project.update({
    where: { id: projectId },
    data: {
      name,
      description,
      dueDate,
      status,
    },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      dueDate: true,
      workspace: { select: { name: true } },
    },
  });

  return { ok: true as const, project };
}

export async function archiveProject(
  userId: string,
  workspaceId: string,
  projectId: string,
) {
  await requirePermission(userId, workspaceId, "project:update");

  await db.project.update({
    where: { id: projectId },
    data: { status: "ARCHIVED" },
  });

  return { ok: true as const };
}

export async function deleteProject(
  userId: string,
  workspaceId: string,
  projectId: string,
) {
  await requirePermission(userId, workspaceId, "project:delete");

  await db.project.delete({
    where: { id: projectId },
  });

  return { ok: true as const };
}

export async function getProjectsForWorkspace(
  userId: string,
  workspaceId: string,
) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const projects = await db.project.findMany({
    where: { workspaceId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      dueDate: true,
      createdAt: true,
    },
  });

  return projects;
}

export async function getProjectForWorkspace(
  userId: string,
  workspaceId: string,
  projectId: string,
) {
  await requirePermission(userId, workspaceId, "workspace:view");

  const project = await db.project.findFirst({
    where: { id: projectId, workspaceId },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      dueDate: true,
      createdAt: true,
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });

  return project;
}