import type { Role } from "@prisma/client";

import { db } from "@/lib/db";
import { AuthorizationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/require-permission";

import { validateMemberRole, type EditableMemberRole } from "./member-validation";

export type WorkspaceMemberSummary = {
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: Date;
};

export async function getWorkspaceMembers(
  userId: string,
  workspaceId: string,
): Promise<WorkspaceMemberSummary[]> {
  await requirePermission(userId, workspaceId, "workspace:view");

  const members = await db.workspaceMember.findMany({
    where: { workspaceId, workspace: { deletedAt: null } },
    orderBy: [{ role: "asc" }, { user: { name: "asc" } }],
    select: {
      userId: true,
      role: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
    },
  });

  return members.map((member) => ({
    userId: member.userId,
    name: member.user.name,
    email: member.user.email,
    role: member.role,
    joinedAt: member.createdAt,
  }));
}

export async function changeMemberRole(
  userId: string,
  workspaceId: string,
  memberId: string,
  value: unknown,
) {
  const result = validateMemberRole(value);
  if (!result.ok) return result;

  await requirePermission(userId, workspaceId, "member:manage");

  const member = await db.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: memberId } },
    select: { role: true, workspace: { select: { deletedAt: true } } },
  });

  if (!member || member.workspace.deletedAt) throw new AuthorizationError();
  if (member.role === "OWNER") {
    throw new AuthorizationError("Owners can only be changed through ownership transfer.");
  }

  const updated = await db.workspaceMember.update({
    where: { workspaceId_userId: { workspaceId, userId: memberId } },
    data: { role: result.role },
    select: { userId: true, role: true },
  });

  return { ok: true as const, member: updated };
}

export type { EditableMemberRole };
