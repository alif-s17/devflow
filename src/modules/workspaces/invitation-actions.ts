"use server";

import { revalidatePath } from "next/cache";

import { AuthorizationError } from "@/lib/errors";
import { requireSession } from "@/lib/session";

import { acceptInvitation, createInvitation } from "./invitation-service";

export type InvitationActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  invitationPath?: string;
  workspaceId?: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof AuthorizationError
    ? error.message
    : "We could not process the invitation. Please try again.";
}

export async function createInvitationAction(
  workspaceId: string,
  _previousState: InvitationActionState,
  _formData: FormData,
): Promise<InvitationActionState> {
  const session = await requireSession();
  void _previousState;
  void _formData;

  try {
    const result = await createInvitation(session.user.id, workspaceId, _formData.get("role"));
    if (!result.ok) return { status: "error", message: result.message };

    revalidatePath(`/workspaces/${workspaceId}/settings`);
    return {
      status: "success",
      message: "Invitation link created. It expires in 7 days.",
      invitationPath: result.invitationPath,
    };
  } catch (error) {
    return { status: "error", message: getErrorMessage(error) };
  }
}

export async function acceptInvitationAction(
  token: string,
  _previousState: InvitationActionState,
  _formData: FormData,
): Promise<InvitationActionState> {
  const session = await requireSession();
  void _previousState;
  void _formData;

  try {
    const result = await acceptInvitation(session.user.id, token);
    if (!result.ok) return { status: "error", message: result.message };

    revalidatePath(`/workspaces/${result.workspaceId}/overview`);
    return {
      status: "success",
      message: "You joined the workspace.",
      workspaceId: result.workspaceId,
    };
  } catch (error) {
    return { status: "error", message: getErrorMessage(error) };
  }
}
