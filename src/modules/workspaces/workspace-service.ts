import { db } from "@/lib/db";
import { AuthorizationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/require-permission";

import { validateWorkspaceName } from "./workspace-validation";

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
}

async function getAvailableSlug(name: string) {
  const base = slugify(name) || "workspace";
  let slug = base;
  let suffix = 2;

  while (await db.workspace.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

export async function getFirstWorkspaceForUser(userId: string) {
  return db.workspace.findFirst({
    where: {
      deletedAt: null,
      memberships: { some: { userId } },
    },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export async function getWorkspaceForUser(userId: string, workspaceId: string) {
  return db.workspace.findFirst({
    where: {
      id: workspaceId,
      deletedAt: null,
      memberships: { some: { userId } },
    },
    select: { id: true, name: true, slug: true },
  });
}

export async function createWorkspace(userId: string, value: unknown) {
  const result = validateWorkspaceName(value);
  if (!result.ok) return result;

  const slug = await getAvailableSlug(result.name);
  const workspace = await db.$transaction(async (tx) => {
    const created = await tx.workspace.create({
      data: {
        name: result.name,
        slug,
        memberships: {
          create: { userId, role: "OWNER" },
        },
      },
      select: { id: true, name: true, slug: true },
    });

    return created;
  });

  return { ok: true as const, workspace };
}

export async function renameWorkspace(userId: string, workspaceId: string, value: unknown) {
  const result = validateWorkspaceName(value);
  if (!result.ok) return result;

  const workspace = await getWorkspaceForUser(userId, workspaceId);
  if (!workspace) throw new AuthorizationError();

  await requirePermission(userId, workspaceId, "workspace:settings");

  const updated = await db.workspace.update({
    where: { id: workspaceId },
    data: { name: result.name },
    select: { id: true, name: true, slug: true },
  });

  return { ok: true as const, workspace: updated };
}
