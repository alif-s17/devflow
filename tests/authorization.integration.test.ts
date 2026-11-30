import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AuthorizationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/require-permission";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);

const userId = "u34-user";
const viewerId = "u34-viewer";
const workspaceId = "u34-workspace";
const otherWorkspaceId = "u34-other-workspace";

describe.skipIf(!canRunDatabaseTests)("requirePermission", () => {
  beforeAll(async () => {
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspace.deleteMany({
      where: { id: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });

    await db.user.createMany({
      data: [
        { id: userId, name: "U3.4 Member", email: "u34-member@devflow.local" },
        { id: viewerId, name: "U3.4 Viewer", email: "u34-viewer@devflow.local" },
      ],
    });
    await db.workspace.createMany({
      data: [
        { id: workspaceId, name: "U3.4 Workspace", slug: "u34-workspace" },
        { id: otherWorkspaceId, name: "U3.4 Other Workspace", slug: "u34-other" },
      ],
    });
    await db.workspaceMember.createMany({
      data: [
        { workspaceId, userId, role: "MEMBER" },
        { workspaceId, userId: viewerId, role: "VIEWER" },
        { workspaceId: otherWorkspaceId, userId, role: "OWNER" },
      ],
    });
  });

  afterAll(async () => {
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspace.deleteMany({
      where: { id: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });
    await db.$disconnect();
  });

  it("returns the scoped membership role when permission is granted", async () => {
    await expect(requirePermission(userId, workspaceId, "task:update")).resolves.toEqual({
      role: "MEMBER",
    });
  });

  it("respects the membership role selected by each workspace", async () => {
    await expect(requirePermission(userId, otherWorkspaceId, "workspace:view")).resolves.toEqual({
      role: "OWNER",
    });
    await expect(requirePermission(userId, workspaceId, "workspace:view")).resolves.toEqual({
      role: "MEMBER",
    });
  });

  it("denies Viewer writes", async () => {
    await expect(requirePermission(viewerId, workspaceId, "task:update")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
  });

  it("denies missing membership even when the user belongs to another workspace", async () => {
    await expect(requirePermission(userId, workspaceId, "member:manage")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
    await expect(
      requirePermission(viewerId, otherWorkspaceId, "workspace:view"),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });
});

if (!canRunDatabaseTests) {
  console.warn(
    "Authorization integration tests skipped: set DATABASE_URL to a migrated PostgreSQL test database.",
  );
}
