import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AuthorizationError } from "@/lib/errors";
import {
  createWorkspace,
  deleteWorkspace,
  getWorkspacesForUser,
  renameWorkspace,
} from "@/modules/workspaces/workspace-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);
const userId = "u41-owner";
const viewerId = "u41-viewer";
const workspaceId = "u41-workspace";
const otherWorkspaceId = "u41-other-workspace";

describe.skipIf(!canRunDatabaseTests)("workspace service", () => {
  beforeAll(async () => {
    await db.workspaceMember.deleteMany({ where: { workspaceId: otherWorkspaceId } });
    await db.workspace.deleteMany({ where: { id: otherWorkspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });
    await db.user.createMany({
      data: [
        { id: userId, name: "U4.1 Owner", email: "u41-owner@devflow.local" },
        { id: viewerId, name: "U4.1 Viewer", email: "u41-viewer@devflow.local" },
      ],
    });
    await db.workspace.create({
      data: {
        id: workspaceId,
        name: "U4.1 Workspace",
        slug: "u41-workspace",
        memberships: {
          create: [
            { userId, role: "OWNER" },
            { userId: viewerId, role: "VIEWER" },
          ],
        },
      },
    });
  });

  afterAll(async () => {
    await db.workspaceMember.deleteMany({ where: { workspaceId: otherWorkspaceId } });
    await db.workspace.deleteMany({ where: { id: otherWorkspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });
    await db.$disconnect();
  });

  it("creates an owner workspace and generates a slug", async () => {
    const result = await createWorkspace(userId, "New Product Team");

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const membership = await db.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: result.workspace.id,
          userId,
        },
      },
    });
    expect(result.workspace.slug).toBe("new-product-team");
    expect(membership?.role).toBe("OWNER");
    await db.workspaceMember.deleteMany({ where: { workspaceId: result.workspace.id } });
    await db.workspace.delete({ where: { id: result.workspace.id } });
  });

  it("allows an owner to rename but denies a viewer", async () => {
    await expect(renameWorkspace(userId, workspaceId, "Renamed Workspace")).resolves.toMatchObject({
      ok: true,
      workspace: { name: "Renamed Workspace" },
    });
    await expect(renameWorkspace(viewerId, workspaceId, "Not allowed")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
  });

  it("returns only active workspaces for the current user", async () => {
    await db.workspace.create({
      data: {
        id: otherWorkspaceId,
        name: "A Workspace",
        slug: "u41-other-workspace",
        memberships: { create: { userId, role: "MEMBER" } },
      },
    });

    const workspaces = await getWorkspacesForUser(userId);

    expect(workspaces).toEqual([
      {
        id: otherWorkspaceId,
        name: "A Workspace",
        slug: "u41-other-workspace",
        role: "MEMBER",
      },
      {
        id: workspaceId,
        name: "Renamed Workspace",
        slug: "u41-workspace",
        role: "OWNER",
      },
    ]);

    await db.workspaceMember.deleteMany({ where: { workspaceId: otherWorkspaceId } });
    await db.workspace.delete({ where: { id: otherWorkspaceId } });
  });

  it("soft-deletes a workspace and hides it from workspace selection", async () => {
    await expect(deleteWorkspace(viewerId, workspaceId)).rejects.toBeInstanceOf(AuthorizationError);
    await expect(deleteWorkspace(userId, workspaceId)).resolves.toMatchObject({ ok: true });
    await expect(getWorkspacesForUser(userId)).resolves.toEqual([]);
    await expect(db.workspace.findUnique({ where: { id: workspaceId } })).resolves.toMatchObject({
      deletedAt: expect.any(Date),
    });
  });
});

if (!canRunDatabaseTests) {
  console.warn(
    "Workspace integration tests skipped: set DATABASE_URL to a migrated PostgreSQL test database.",
  );
}
