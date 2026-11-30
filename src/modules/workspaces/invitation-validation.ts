import type { Role } from "@prisma/client";

export const invitationRoles = ["ADMIN", "MEMBER", "VIEWER"] as const satisfies readonly Role[];
export type InvitationRole = (typeof invitationRoles)[number];

export function validateInvitationRole(
  value: unknown,
): { ok: true; role: InvitationRole } | { ok: false; message: string } {
  if (typeof value !== "string" || !invitationRoles.includes(value as InvitationRole)) {
    return { ok: false, message: "Choose a valid invitation role." };
  }

  return { ok: true, role: value as InvitationRole };
}

export function validateInvitationToken(
  value: unknown,
): { ok: true; token: string } | { ok: false; message: string } {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(value)) {
    return { ok: false, message: "This invitation link is invalid." };
  }

  return { ok: true, token: value };
}
