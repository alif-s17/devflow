"use server";

import { revalidatePath } from "next/cache";

import { AuthorizationError } from "@/lib/errors";
import { requireSession } from "@/lib/session";

import { changeMemberRole } from "./member-service";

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
