"use client";

import React, { useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import {
  generateBreakdownAction,
  approveProposalAction,
  rejectProposalAction,
} from "@/modules/ai/ai-actions";
import type { TaskProposal } from "@/modules/ai/output-schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AiBreakdownPage() {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const workspaceId = segments[3] ?? "";
  const projectId = segments[5] ?? "";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [proposalId, setProposalId] = useState<string | null>(null);
  const [edited, setEdited] = useState<TaskProposal | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const fd = new FormData();
    fd.set("title", title);
    fd.set("description", description);
    startTransition(async () => {
      const result = await generateBreakdownAction(workspaceId, projectId, { status: "idle" }, fd);
      if (result.status === "error") {
        setError(result.message ?? "Failed to generate proposal.");
        return;
      }
      if (result.proposalId) {
        setProposalId(result.proposalId);
        const r = await fetchProposal(workspaceId, result.proposalId);
        if (r) setEdited(r);
        setMessage(result.message ?? null);
      }
    });
  };

  const handleApprove = () => {
    if (!proposalId || !edited) return;
    setError(null);
    startTransition(async () => {
      const result = await approveProposalAction(workspaceId, proposalId, edited);
      if (result.status === "error") {
        setError(result.message ?? "Failed to approve.");
        return;
      }
      setMessage(result.message ?? "Approved.");
      setProposalId(null);
      setEdited(null);
    });
  };

  const handleReject = () => {
    if (!proposalId) return;
    setError(null);
    startTransition(async () => {
      const result = await rejectProposalAction(workspaceId, proposalId);
      if (result.status === "error") {
        setError(result.message ?? "Failed to reject.");
        return;
      }
      setMessage(result.message ?? "Rejected.");
      setProposalId(null);
      setEdited(null);
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-xl font-semibold">AI Task Breakdown</h1>

      <Card>
        <CardHeader>
          <CardTitle>Generate proposal</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-3">
            <Input placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <Input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
            <Button type="submit" disabled={isPending}>
              {isPending ? "Generating..." : "Generate"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-green-600">{message}</p>}

      {edited && (
        <Card>
          <CardHeader>
            <CardTitle>Editable proposal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input value={edited.title} onChange={(e) => setEdited({ ...edited, title: e.target.value })} />
            <Input value={edited.description ?? ""} onChange={(e) => setEdited({ ...edited, description: e.target.value })} />
            <Select value={edited.priority} onValueChange={(v) => setEdited({ ...edited, priority: v as TaskProposal["priority"] })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" value={edited.dueDate ?? ""} onChange={(e) => setEdited({ ...edited, dueDate: e.target.value || undefined })} />
            <div className="flex gap-2">
              <Button onClick={handleApprove} disabled={isPending}>Approve</Button>
              <Button variant="outline" onClick={handleReject} disabled={isPending}>Reject</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

async function fetchProposal(workspaceId: string, proposalId: string): Promise<TaskProposal | null> {
  const { getProposalAction } = await import("@/modules/ai/ai-actions");
  const res = await getProposalAction(workspaceId, proposalId);
  if (!res.proposal) return null;
  return res.proposal.payload as TaskProposal;
}