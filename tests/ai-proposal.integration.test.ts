import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AuthorizationError } from "@/lib/errors";
import { generateTaskBreakdown, approveProposal, rejectProposal } from "@/modules/ai/ai-service";

const db = new PrismaClient();
const canRunDatabaseTests = Boolean(process.env.DATABASE_URL);

const userId = "u87-member";
const viewerId = "u87-viewer";
const workspaceId = "u87-workspace";
const projectId = "u87-project";

describe.skipIf(!canRunDatabaseTests)("AI proposal approval and re-authorization", () => {
  beforeAll(async () => {
    await db.aiProposal.deleteMany({ where: { project: { workspaceId } } });
    await db.aiRun.deleteMany({ where: { workspaceId } });
    await db.task.deleteMany({ where: { project: { workspaceId } } });
    await db.project.deleteMany({ where: { workspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });

    await db.user.createMany({
      data: [
        { id: userId, name: "U8.7 Member", email: "u87-member@devflow.local" },
        { id: viewerId, name: "U8.7 Viewer", email: "u87-viewer@devflow.local" },
      ],
    });
    await db.workspace.create({
      data: { id: workspaceId, name: "U8.7 Workspace", slug: "u87-workspace" },
    });
    await db.workspaceMember.createMany({
      data: [
        { workspaceId, userId, role: "MEMBER" },
        { workspaceId, userId: viewerId, role: "VIEWER" },
      ],
    });
    await db.project.create({
      data: { id: projectId, name: "U8.7 Project", workspaceId, createdById: userId },
    });
  });

  afterAll(async () => {
    await db.aiProposal.deleteMany({ where: { project: { workspaceId } } });
    await db.aiRun.deleteMany({ where: { workspaceId } });
    await db.task.deleteMany({ where: { project: { workspaceId } } });
    await db.project.deleteMany({ where: { workspaceId } });
    await db.workspaceMember.deleteMany({ where: { workspaceId } });
    await db.workspace.deleteMany({ where: { id: workspaceId } });
    await db.user.deleteMany({ where: { id: { in: [userId, viewerId] } } });
    await db.$disconnect();
  });

  it("generates a proposal", async () => {
    const result = await generateTaskBreakdown(userId, workspaceId, projectId, { title: "Breakdown task" });
    expect(result.proposalId).toBeDefined();
    expect(result.proposal.title).toBe("Mock proposed task");
  });

  it("denies approval for viewers", async () => {
    const { proposalId } = await generateTaskBreakdown(userId, workspaceId, projectId, { title: "Viewer test" });
    await expect(
      approveProposal(viewerId, workspaceId, proposalId, {
        title: "Approved",
        priority: "medium",
        tags: [],
      }),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("approves and creates a task", async () => {
    const { proposalId } = await generateTaskBreakdown(userId, workspaceId, projectId, { title: "Approve test" });
    const result = await approveProposal(userId, workspaceId, proposalId, {
      title: "Approved task",
      priority: "high",
      tags: [],
    });
    expect(result.ok).toBe(true);
    expect(result.taskId).toBeDefined();
    const proposal = await db.aiProposal.findUnique({ where: { id: proposalId } });
    expect(proposal?.status).toBe("APPROVED");
  });

  it("rejects double approval", async () => {
    const { proposalId } = await generateTaskBreakdown(userId, workspaceId, projectId, { title: "Double approve" });
    await approveProposal(userId, workspaceId, proposalId, { title: "First", priority: "medium", tags: [] });
    await expect(
      approveProposal(userId, workspaceId, proposalId, { title: "Second", priority: "medium", tags: [] }),
    ).rejects.toThrow();
  });

  it("rejects a proposal", async () => {
    const { proposalId } = await generateTaskBreakdown(userId, workspaceId, projectId, { title: "Reject test" });
    const result = await rejectProposal(userId, workspaceId, proposalId, "not needed");
    expect(result.ok).toBe(true);
    const proposal = await db.aiProposal.findUnique({ where: { id: proposalId } });
    expect(proposal?.status).toBe("REJECTED");
  });

  it("denies rejection for viewers", async () => {
    const { proposalId } = await generateTaskBreakdown(userId, workspaceId, projectId, { title: "Viewer reject" });
    await expect(rejectProposal(viewerId, workspaceId, proposalId)).rejects.toBeInstanceOf(AuthorizationError);
  });
});