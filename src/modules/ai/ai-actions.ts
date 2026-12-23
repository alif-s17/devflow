"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/session";
import {
  generateTaskBreakdown,
  getProposal,
  approveProposal,
  rejectProposal,
  type GenerateBreakdownInput,
} from "./ai-service";
import type { TaskProposal } from "./output-schemas";

export type AiActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  proposalId?: string;
  taskId?: string;
};

export async function generateBreakdownAction(
  workspaceId: string,
  projectId: string,
  _previousState: AiActionState,
  formData: FormData,
): Promise<AiActionState> {
  void _previousState;
  const session = await requireSession();
  const title = (formData.get("title") as string) ?? "";
  const description = (formData.get("description") as string) ?? undefined;
  if (!title.trim()) return { status: "error", message: "Title is required." };
  try {
    const result = await generateTaskBreakdown(session.user.id, workspaceId, projectId, {
      title,
      description,
    });
    revalidatePath(`/workspaces/${workspaceId}/projects/${projectId}`);
    return { status: "success", message: "Proposal generated.", proposalId: result.proposalId };
  } catch (err) {
    return { status: "error", message: err instanceof Error ? err.message : "Failed to generate." };
  }
}

export async function approveProposalAction(
  workspaceId: string,
  proposalId: string,
  edited: TaskProposal,
): Promise<AiActionState> {
  const session = await requireSession();
  try {
    const result = await approveProposal(session.user.id, workspaceId, proposalId, edited);
    revalidatePath(`/workspaces/${workspaceId}/board`);
    revalidatePath(`/workspaces/${workspaceId}/list`);
    return { status: "success", message: "Proposal approved.", taskId: result.taskId };
  } catch (err) {
    return { status: "error", message: err instanceof Error ? err.message : "Failed to approve." };
  }
}

export async function rejectProposalAction(
  workspaceId: string,
  proposalId: string,
  reason?: string,
): Promise<AiActionState> {
  const session = await requireSession();
  try {
    await rejectProposal(session.user.id, workspaceId, proposalId, reason);
    return { status: "success", message: "Proposal rejected." };
  } catch (err) {
    return { status: "error", message: err instanceof Error ? err.message : "Failed to reject." };
  }
}

export async function getProposalAction(workspaceId: string, proposalId: string) {
  try {
    const session = await requireSession();
    const proposal = await getProposal(session.user.id, workspaceId, proposalId);
    return { proposal };
  } catch {
    return { proposal: null };
  }
}