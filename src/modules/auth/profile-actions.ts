"use server";

import { revalidatePath } from "next/cache";

import { requireSession } from "@/lib/session";

import { updateProfileName } from "./profile-service";

export type ProfileActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function updateProfileAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await requireSession();
  const result = await updateProfileName(session.user.id, formData.get("name"));

  if (!result.ok) {
    return { status: "error", message: result.message };
  }

  revalidatePath("/profile");
  return { status: "success", message: "Profile updated." };
}
