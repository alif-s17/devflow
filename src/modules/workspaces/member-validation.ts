import type { Role } from "@prisma/client";

export const editableMemberRoles = ["ADMIN", "MEMBER", "VIEWER"] as const;
export type EditableMemberRole = (typeof editableMemberRoles)[number];

export function validateMemberRole(
  value: unknown,
): { ok: true; role: EditableMemberRole } | { ok: false; message: string } {
  if (typeof value !== "string" || !editableMemberRoles.includes(value as EditableMemberRole)) {
    return { ok: false, message: "Choose a valid member role." };
  }

  return { ok: true, role: value as EditableMemberRole };
}

export function getMemberRoleLabel(role: Role) {
  return role === "OWNER"
    ? "Owner"
    : role === "ADMIN"
      ? "Admin"
      : role === "VIEWER"
        ? "Viewer"
        : "Member";
}
