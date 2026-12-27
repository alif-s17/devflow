"use service";

import { db } from "@/lib/db";
import { requirePermission } from "@/modules/auth/require-permission";
import { createTask } from "@/modules/tasks/task-service";
import { createLlmProvider, LlmProviderName } from "./llm-provider";
import { validateAiOutput, type TaskProposal } from "./output-schemas";

export type GenerateBreakdownInput = {
  title: string;
  description?: string;
};

export type GenerateBreakdownResult = {
  aiRunId: string;
  proposalId: string;
  proposal: TaskProposal;
};

export async function generateTaskBreakdown(
  userId: string,
  workspaceId: string,
  projectId: string,
  input: GenerateBreakdownInput,
): Promise<GenerateBreakdownResult> {
  await requirePermission(userId, workspaceId, "ai:generate");

  const project = await db.project.findFirst({
    where: { id: projectId, workspaceId },
  });
  if (!project) throw new Error("Project not found in workspace");

  const provider = createLlmProvider(LlmProviderName.Anthropic, process.env.ANTHROPIC_API_KEY ?? "");
  const prompt = `Generate a task proposal for: ${input.title}. ${input.description ?? ""}`;

  const aiRun = await db.aiRun.create({
    data: {
      workspaceId,
      userId,
      type: "task_breakdown",
      status: "IN_PROGRESS",
      model: provider.model,
    },
  });

  const startTime = Date.now();
  let proposal: TaskProposal;
  try {
    const raw = await provider.complete(prompt);
    const parsed = JSON.parse(raw);
    const output = validateAiOutput(parsed, "task_proposal");
    proposal = output as TaskProposal;
    await db.aiRun.update({
      data: {
        status: "COMPLETED",
        tokens: Math.ceil(prompt.length / 4) + Math.ceil(raw.length / 4),
        latencyMs: Date.now() - startTime,
      },
      where: { id: aiRun.id },
    });
  } catch (err) {
    await db.aiRun.update({
      data: { status: "FAILED", latencyMs: Date.now() - startTime },
      where: { id: aiRun.id },
    });
    throw err;
  }

  const aiProposal = await db.aiProposal.create({
    data: {
      aiRunId: aiRun.id,
      projectId,
      payload: proposal as unknown as object,
      status: "PENDING",
    },
  });

  return { aiRunId: aiRun.id, proposalId: aiProposal.id, proposal };
}

export async function getProposal(
  userId: string,
  workspaceId: string,
  proposalId: string,
) {
  await requirePermission(userId, workspaceId, "workspace:view");
  const proposal = await db.aiProposal.findFirst({
    where: { id: proposalId, project: { workspaceId } },
    include: { aiRun: true, project: true },
  });
  if (!proposal) throw new Error("Proposal not found");
  return proposal;
}

export async function approveProposal(
  userId: string,
  workspaceId: string,
  proposalId: string,
  edited: TaskProposal,
) {
  await requirePermission(userId, workspaceId, "ai:approve");

  const proposal = await db.aiProposal.findFirst({
    where: { id: proposalId, project: { workspaceId } },
  });
  if (!proposal) throw new Error("Proposal not found");
  if (proposal.status !== "PENDING") throw new Error("Proposal already decided");

  const project = await db.project.findFirst({
    where: { id: proposal.projectId, workspaceId },
  });
  if (!project) throw new Error("Project not found");

  const dueDate = edited.dueDate ? new Date(edited.dueDate) : null;
  const priorityMap: Record<string, "LOW" | "MEDIUM" | "HIGH" | "URGENT"> = {
    low: "LOW",
    medium: "MEDIUM",
    high: "HIGH",
    critical: "URGENT",
  };

  const result = await createTask(
    userId,
    workspaceId,
    proposal.projectId,
    edited.title,
    edited.description ?? null,
    "TODO",
    priorityMap[edited.priority] ?? "MEDIUM",
    "FEATURE",
    null,
    dueDate,
    null,
  );

  await db.aiProposal.update({
    data: { status: "APPROVED", payload: edited as unknown as object },
    where: { id: proposalId },
  });

  await db.activity.create({
    data: {
      workspaceId,
      projectId: proposal.projectId,
      taskId: result.task.id,
      userId,
      type: "AI_PROPOSAL_APPROVED",
      metadata: { proposalId, title: edited.title },
    },
  });

  return { ok: true as const, taskId: result.task.id };
}

export async function rejectProposal(
  userId: string,
  workspaceId: string,
  proposalId: string,
  reason?: string,
) {
  await requirePermission(userId, workspaceId, "ai:approve");

  const proposal = await db.aiProposal.findFirst({
    where: { id: proposalId, project: { workspaceId } },
  });
  if (!proposal) throw new Error("Proposal not found");
  if (proposal.status !== "PENDING") throw new Error("Proposal already decided");

  await db.aiProposal.update({
    data: { status: "REJECTED" },
    where: { id: proposalId },
  });

  await db.activity.create({
    data: {
      workspaceId,
      projectId: proposal.projectId,
      userId,
      type: "AI_PROPOSAL_REJECTED",
      metadata: { proposalId, reason: reason ?? null },
    },
  });

  return { ok: true as const };
}