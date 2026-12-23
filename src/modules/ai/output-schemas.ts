"use service";

import { z } from "zod";

// Zod schemas for validating LLM output

export const TaskProposalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  assignedTo: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  dueDate: z.string().optional(),
  estimatedEffort: z.number().int().min(0).optional(),
  tags: z.array(z.string()).default([]),
});

export const MilestonePredictionSchema = z.object({
  milestoneTitle: z.string().min(1).max(200),
  predictedCompletion: z.string().datetime(),
  confidence: z.number().min(0).max(1).default(0.5),
  factors: z.array(z.string()).default([]),
  risks: z.array(z.string()).default([]),
});

export const RiskAssessmentSchema = z.object({
  riskLevel: z.enum(["low", "medium", "high", "critical"]),
  description: z.string().min(1),
  affectedAreas: z.array(z.string()).default([]),
  mitigationSteps: z.array(z.string()).default([]),
  probability: z.number().min(0).max(1),
  impact: z.number().min(0).max(1),
});

export const AiRunSchema = z.object({
  id: z.string().uuid(),
  model: z.enum(["claude-3-opus-5-5", "claude-3-sonnet-5-5", "claude-3-haiku-5-5"]),
  temperature: z.number().min(0).max(1),
  prompt: z.string(),
  createdAt: z.date(),
  completedAt: z.date().optional(),
  status: z.enum(["pending", "in_progress", "completed", "failed"]).default("pending"),
  tokensUsed: z.number().int().min(0).optional(),
  output: z.any().optional(),
  error: z.string().optional(),
});

export const AiProposalSchema = z.object({
  id: z.string().uuid(),
  taskId: z.string().uuid(),
  proposer: z.string(),
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
  content: z.any(),
  createdAt: z.date(),
  updatedAt: z.date(),
  expiresAt: z.date(),
});

// Type exports

export type TaskProposal = z.infer<typeof TaskProposalSchema>;
export type MilestonePrediction = z.infer<typeof MilestonePredictionSchema>;
export type RiskAssessment = z.infer<typeof RiskAssessmentSchema>;
export type AiRun = z.infer<typeof AiRunSchema>;
export type AiProposal = z.infer<typeof AiProposalSchema>;

// Discriminated union for AI outputs

export const AiOutputSchema = z.discriminatedUnion("type", [
  TaskProposalSchema.extend({ type: z.literal("task_proposal") }),
  MilestonePredictionSchema.extend({ type: z.literal("milestone_prediction") }),
  RiskAssessmentSchema.extend({ type: z.literal("risk_assessment") }),
]);

export type AiOutput = z.infer<typeof AiOutputSchema>;

export function validateAiOutput(
  output: unknown,
  type: "task_proposal" | "milestone_prediction" | "risk_assessment",
): AiOutput {
  switch (type) {
    case "task_proposal":
      return TaskProposalSchema.parse(output) as AiOutput;
    case "milestone_prediction":
      return MilestonePredictionSchema.parse(output) as AiOutput;
    case "risk_assessment":
      return RiskAssessmentSchema.parse(output) as AiOutput;
  }
}
