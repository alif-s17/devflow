import type { Role } from "@prisma/client";

import { db } from "@/lib/db";
import { AuthorizationError } from "@/lib/errors";

import { hasPermission, type Permission } from "./policy";

export async function requirePermission(
  userId: string,
  workspaceId: string,
  permission: Permission,
): Promise<{ role: Role }> {
  const membership = await db.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: {
      role: true,
      workspace: {
        select: { deletedAt: true },
      },
    },
  });

  if (
    !membership ||
    membership.workspace.deletedAt ||
    !hasPermission(membership.role, permission)
  ) {
    throw new AuthorizationError();
  }

  return { role: membership.role };
}
