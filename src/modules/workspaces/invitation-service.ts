import { createHash, randomBytes } from "node:crypto";

import { db } from "@/lib/db";
import { AuthorizationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/require-permission";

import {
  validateInvitationRole,
  validateInvitationToken,
  type InvitationRole,
} from "./invitation-validation";

const INVITATION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export type InvitationResult =
  { ok: true; invitationPath: string; expiresAt: Date } | { ok: false; message: string };

export async function createInvitation(
  userId: string,
  workspaceId: string,
  value: unknown,
): Promise<InvitationResult> {
  const roleResult = validateInvitationRole(value);
  if (!roleResult.ok) return roleResult;

  await requirePermission(userId, workspaceId, "member:manage");

  const workspace = await db.workspace.findFirst({
    where: { id: workspaceId, deletedAt: null },
    select: { id: true },
  });
  if (!workspace) throw new AuthorizationError();

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITATION_LIFETIME_MS);

  await db.invitation.create({
    data: {
      workspaceId,
      role: roleResult.role,
      tokenHash: hashToken(token),
      expiresAt,
    },
  });

  return { ok: true, invitationPath: `/invite/${token}`, expiresAt };
}

export async function acceptInvitation(
  userId: string,
  value: unknown,
): Promise<{ ok: true; workspaceId: string } | { ok: false; message: string }> {
  const tokenResult = validateInvitationToken(value);
  if (!tokenResult.ok) return tokenResult;

  const tokenHash = hashToken(tokenResult.token);

  return db.$transaction(async (tx) => {
    const invitation = await tx.invitation.findUnique({
      where: { tokenHash },
      select: {
        workspaceId: true,
        role: true,
        expiresAt: true,
        usedAt: true,
        workspace: { select: { deletedAt: true } },
      },
    });

    if (
      !invitation ||
      invitation.usedAt ||
      invitation.expiresAt <= new Date() ||
      invitation.workspace.deletedAt
    ) {
      return { ok: false as const, message: "This invitation is expired or no longer available." };
    }

    const existingMembership = await tx.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId: invitation.workspaceId, userId } },
      select: { userId: true },
    });
    if (existingMembership) {
      return { ok: false as const, message: "You already belong to this workspace." };
    }

    await tx.workspaceMember.create({
      data: { workspaceId: invitation.workspaceId, userId, role: invitation.role },
    });
    await tx.invitation.update({
      where: { tokenHash },
      data: { usedAt: new Date() },
    });

    return { ok: true as const, workspaceId: invitation.workspaceId };
  });
}

export function getInvitationRoleLabel(role: InvitationRole) {
  return role === "ADMIN" ? "Admin" : role === "VIEWER" ? "Viewer" : "Member";
}
