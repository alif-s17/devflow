import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AuthorizationError } from "@/lib/errors";
import {
  changeMemberRole,
  getWorkspaceMembers,
  removeMember,
  transferOwnership,
} from "@/modules/workspaces/member-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);
const ownerId = "u44-owner";
const otherOwnerId = "u44-other-owner";
const adminId = "u44-admin";
const memberId = "u44-member";
const viewerId = "u44-viewer";
const otherWorkspaceId = "u44-other";
const workspaceId = "u44-workspace";

describe.skipIf(!canRunDatabaseTests)("member service", () => {
  beforeAll(async () => {
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspace.deleteMany({ where: { id: { in: [workspaceId, otherWorkspaceId] } } });
    await db.user.deleteMany({
      where: { id: { in: [ownerId, otherOwnerId, adminId, memberId, viewerId] } },
    });
    await db.user.createMany({
      data: [
        { id: ownerId, name: "U4.4 Owner", email: "u44-owner@devflow.local" },
        { id: otherOwnerId, name: "U4.4 Other Owner", email: "u44-other-owner@devflow.local" },
        { id: adminId, name: "U4.4 Admin", email: "u44-admin@devflow.local" },
        { id: memberId, name: "U4.4 Member", email: "u44-member@devflow.local" },
        { id: viewerId, name: "U4.4 Viewer", email: "u44-viewer@devflow.local" },
      ],
    });
    await db.workspace.create({
      data: {
        id: workspaceId,
        name: "U4.4 Workspace",
        slug: "u44-workspace",
        memberships: {
          create: [
            { userId: ownerId, role: "OWNER" },
            { userId: adminId, role: "ADMIN" },
            { userId: memberId, role: "MEMBER" },
            { userId: viewerId, role: "VIEWER" },
          ],
        },
      },
    });
    await db.workspace.create({
      data: {
        id: otherWorkspaceId,
        name: "U4.4 Other",
        slug: "u44-other",
        memberships: { create: { userId: otherOwnerId, role: "OWNER" } },
      },
    });
  });

  afterAll(async () => {
    await db.workspaceMember.deleteMany({
      where: { workspaceId: { in: [workspaceId, otherWorkspaceId] } },
    });
    await db.workspace.deleteMany({ where: { id: { in: [workspaceId, otherWorkspaceId] } } });
    await db.user.deleteMany({
      where: { id: { in: [ownerId, otherOwnerId, adminId, memberId, viewerId] } },
    });
    await db.$disconnect();
  });

  it("lists only members of the requested workspace", async () => {
    await expect(getWorkspaceMembers(memberId, workspaceId)).resolves.toHaveLength(4);
  });

  it("allows an owner or admin to update a non-owner role", async () => {
    await expect(changeMemberRole(adminId, workspaceId, memberId, "VIEWER")).resolves.toMatchObject(
      { ok: true },
    );
    await expect(
      db.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId, userId: memberId } },
      }),
    ).resolves.toMatchObject({ role: "VIEWER" });
    await expect(changeMemberRole(ownerId, workspaceId, memberId, "MEMBER")).resolves.toMatchObject(
      { ok: true },
    );
  });

  it("denies viewers, cross-workspace targets and owner role changes", async () => {
    await expect(changeMemberRole(viewerId, workspaceId, memberId, "ADMIN")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
    await expect(changeMemberRole(ownerId, workspaceId, memberId, "OWNER")).resolves.toMatchObject({
      ok: false,
    });
    await expect(
      changeMemberRole(ownerId, workspaceId, otherOwnerId, "VIEWER"),
    ).rejects.toBeInstanceOf(AuthorizationError);
    await expect(changeMemberRole(ownerId, workspaceId, ownerId, "ADMIN")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
    await expect(changeMemberRole(ownerId, workspaceId, memberId, "VIEWER")).resolves.toMatchObject(
      { ok: true },
    );
  });

  it("does not let admins change or remove an owner", async () => {
    await expect(changeMemberRole(adminId, workspaceId, ownerId, "MEMBER")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
    await expect(removeMember(adminId, workspaceId, ownerId)).rejects.toBeInstanceOf(
      AuthorizationError,
    );
  });

  it("transfers ownership and keeps the previous owner as an admin", async () => {
    await expect(transferOwnership(ownerId, workspaceId, ownerId)).rejects.toBeInstanceOf(
      AuthorizationError,
    );
    await expect(transferOwnership(ownerId, workspaceId, otherOwnerId)).rejects.toBeInstanceOf(
      AuthorizationError,
    );

    await expect(transferOwnership(ownerId, workspaceId, adminId)).resolves.toMatchObject({
      ok: true,
      member: { userId: adminId, role: "OWNER" },
    });
    await expect(
      db.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId, userId: ownerId } },
      }),
    ).resolves.toMatchObject({ role: "ADMIN" });
    await expect(transferOwnership(adminId, workspaceId, ownerId)).resolves.toMatchObject({
      ok: true,
    });
  });

  it("removes non-owners and protects owners and unauthorized users", async () => {
    await expect(removeMember(viewerId, workspaceId, memberId)).rejects.toBeInstanceOf(
      AuthorizationError,
    );
    await expect(removeMember(ownerId, workspaceId, ownerId)).rejects.toBeInstanceOf(
      AuthorizationError,
    );
    await expect(removeMember(ownerId, workspaceId, viewerId)).resolves.toMatchObject({ ok: true });
    await expect(
      db.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId, userId: viewerId } },
      }),
    ).resolves.toBeNull();
  });
});

if (!canRunDatabaseTests) {
  console.warn(
    "Member integration tests skipped: set DATABASE_URL to a migrated PostgreSQL test database.",
  );
}
