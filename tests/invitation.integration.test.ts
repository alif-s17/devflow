import { createHash } from "node:crypto";

import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AuthorizationError } from "@/lib/errors";
import { acceptInvitation, createInvitation } from "@/modules/workspaces/invitation-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);
const ownerId = "u43-owner";
const viewerId = "u43-viewer";
const inviteeId = "u43-invitee";
const workspaceId = "u43-workspace";

describe.skipIf(!canRunDatabaseTests)("invitation service", () => {
  beforeAll(async () => {
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [ownerId, viewerId, inviteeId] } } });
    await db.user.createMany({
      data: [
        { id: ownerId, name: "U4.3 Owner", email: "u43-owner@devflow.local" },
        { id: viewerId, name: "U4.3 Viewer", email: "u43-viewer@devflow.local" },
        { id: inviteeId, name: "U4.3 Invitee", email: "u43-invitee@devflow.local" },
      ],
    });
    await db.workspace.create({
      data: {
        id: workspaceId,
        name: "U4.3 Workspace",
        slug: "u43-workspace",
        memberships: {
          create: [
            { userId: ownerId, role: "OWNER" },
            { userId: viewerId, role: "VIEWER" },
          ],
        },
      },
    });
  });

  afterAll(async () => {
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [ownerId, viewerId, inviteeId] } } });
    await db.$disconnect();
  });

  it("creates a hashed member invitation for an authorized manager", async () => {
    const result = await createInvitation(ownerId, workspaceId, "MEMBER");

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const token = result.invitationPath.split("/").at(-1);
    expect(token).toHaveLength(43);
    const invitation = await db.invitation.findUnique({
      where: {
        tokenHash: createHash("sha256")
          .update(token ?? "")
          .digest("hex"),
      },
    });
    expect(invitation).toMatchObject({ workspaceId, role: "MEMBER", usedAt: null });
    expect(invitation?.tokenHash).not.toBe(token);
  });

  it("denies viewers from creating invitations", async () => {
    await expect(createInvitation(viewerId, workspaceId, "MEMBER")).rejects.toBeInstanceOf(
      AuthorizationError,
    );
  });

  it("rejects invalid invitation roles and tokens", async () => {
    await expect(createInvitation(ownerId, workspaceId, "OWNER")).resolves.toEqual({
      ok: false,
      message: "Choose a valid invitation role.",
    });
    await expect(acceptInvitation(inviteeId, "not-a-token")).resolves.toEqual({
      ok: false,
      message: "This invitation link is invalid.",
    });
  });

  it("accepts an invitation once and creates the scoped membership", async () => {
    const created = await createInvitation(ownerId, workspaceId, "VIEWER");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const token = created.invitationPath.split("/").at(-1);
    await expect(acceptInvitation(inviteeId, token)).resolves.toEqual({
      ok: true,
      workspaceId,
    });
    await expect(acceptInvitation(ownerId, token)).resolves.toMatchObject({ ok: false });
    await expect(
      db.workspaceMember.findUnique({
        where: { workspaceId_userId: { workspaceId, userId: inviteeId } },
      }),
    ).resolves.toMatchObject({ role: "VIEWER" });
  });

  it("rejects expired invitations", async () => {
    const token = "b".repeat(43);
    await db.invitation.create({
      data: {
        workspaceId,
        role: "MEMBER",
        tokenHash: createHash("sha256").update(token).digest("hex"),
        expiresAt: new Date(Date.now() - 1000),
      },
    });

    await expect(acceptInvitation(inviteeId, token)).resolves.toEqual({
      ok: false,
      message: "This invitation is expired or no longer available.",
    });
  });

  it("rejects acceptance by an existing member", async () => {
    const created = await createInvitation(ownerId, workspaceId, "MEMBER");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const token = created.invitationPath.split("/").at(-1);
    await expect(acceptInvitation(inviteeId, token)).resolves.toEqual({
      ok: false,
      message: "You already belong to this workspace.",
    });
    await expect(
      db.invitation.findUnique({
        where: {
          tokenHash: createHash("sha256")
            .update(token ?? "")
            .digest("hex"),
        },
      }),
    ).resolves.toMatchObject({ usedAt: null });
  });

  it("rejects invitations for a deleted workspace", async () => {
    const deletedWorkspaceId = "u43-deleted-workspace";
    await db.workspace.create({
      data: {
        id: deletedWorkspaceId,
        name: "U4.3 Deleted Workspace",
        slug: "u43-deleted-workspace",
        memberships: { create: { userId: ownerId, role: "OWNER" } },
      },
    });

    const created = await createInvitation(ownerId, deletedWorkspaceId, "MEMBER");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const token = created.invitationPath.split("/").at(-1);
    await db.workspace.update({
      where: { id: deletedWorkspaceId },
      data: { deletedAt: new Date() },
    });

    await expect(acceptInvitation(inviteeId, token)).resolves.toEqual({
      ok: false,
      message: "This invitation is expired or no longer available.",
    });

    await db.workspaceMember.deleteMany({ where: { workspaceId: deletedWorkspaceId } });
    await db.workspace.delete({ where: { id: deletedWorkspaceId } });
  });
});

if (!canRunDatabaseTests) {
  console.warn(
    "Invitation integration tests skipped: set DATABASE_URL to a migrated PostgreSQL test database.",
  );
}
