"use server";

import { revalidatePath } from "next/cache";

import { AuthorizationError } from "@/lib/errors";
import { requireSession } from "@/lib/session";

import { changeMemberRole, removeMember, transferOwnership } from "./member-service";

export type MemberActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof AuthorizationError
    ? error.message
    : "We could not update this member. Please try again.";
}

export async function changeMemberRoleAction(
  workspaceId: string,
  memberId: string,
  _previousState: MemberActionState,
  formData: FormData,
): Promise<MemberActionState> {
  const session = await requireSession();
  void _previousState;

  try {
    const result = await changeMemberRole(
      session.user.id,
      workspaceId,
      memberId,
      formData.get("role"),
    );
    if (!result.ok) return { status: "error", message: result.message };

    revalidatePath(`/workspaces/${workspaceId}/settings`);
    return { status: "success", message: "Role updated." };
  } catch (error) {
    return { status: "error", message: getErrorMessage(error) };
  }
}

export async function removeMemberAction(
  workspaceId: string,
  memberId: string,
  _previousState: MemberActionState,
  _formData: FormData,
): Promise<MemberActionState> {
  const session = await requireSession();
  void _previousState;
  void _formData;

  try {
    await removeMember(session.user.id, workspaceId, memberId);
    revalidatePath(`/workspaces/${workspaceId}/settings`);
    return { status: "success", message: "Member removed." };
  } catch (error) {
    return { status: "error", message: getErrorMessage(error) };
  }
}

export async function transferOwnershipAction(
  workspaceId: string,
  memberId: string,
  _previousState: MemberActionState,
  _formData: FormData,
): Promise<MemberActionState> {
  const session = await requireSession();
  void _previousState;
  void _formData;

  try {
    await transferOwnership(session.user.id, workspaceId, memberId);
    revalidatePath(`/workspaces/${workspaceId}/settings`);
    revalidatePath("/workspaces");
    return { status: "success", message: "Ownership transferred." };
  } catch (error) {
    return { status: "error", message: getErrorMessage(error) };
  }
}
