"use server";

import { revalidatePath } from "next/cache";

import { AuthorizationError } from "@/lib/errors";
import { requireSession } from "@/lib/session";

import { createWorkspace, deleteWorkspace, renameWorkspace } from "./workspace-service";

export type WorkspaceActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  workspaceId?: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof AuthorizationError
    ? error.message
    : "We could not update the workspace. Please try again.";
}

export async function createWorkspaceAction(
  _previousState: WorkspaceActionState,
  formData: FormData,
): Promise<WorkspaceActionState> {
  const session = await requireSession();
  const result = await createWorkspace(session.user.id, formData.get("name"));

  if (!result.ok) return { status: "error", message: result.message };

  revalidatePath("/workspaces");
  return {
    status: "success",
    message: "Workspace created.",
    workspaceId: result.workspace.id,
  };
}

export async function renameWorkspaceAction(
  workspaceId: string,
  _previousState: WorkspaceActionState,
  formData: FormData,
): Promise<WorkspaceActionState> {
  const session = await requireSession();

  try {
    const result = await renameWorkspace(session.user.id, workspaceId, formData.get("name"));
    if (!result.ok) return { status: "error", message: result.message };

    revalidatePath(`/workspaces/${workspaceId}/settings`);
    return { status: "success", message: "Workspace renamed." };
  } catch (error) {
    return { status: "error", message: getErrorMessage(error) };
  }
}

export async function deleteWorkspaceAction(
  workspaceId: string,
  _previousState: WorkspaceActionState,
  _formData: FormData,
): Promise<WorkspaceActionState> {
  const session = await requireSession();
  void _previousState;
  void _formData;

  try {
    await deleteWorkspace(session.user.id, workspaceId);
    revalidatePath("/workspaces");
    return { status: "success", message: "Workspace deleted." };
  } catch (error) {
    return { status: "error", message: getErrorMessage(error) };
  }
}
