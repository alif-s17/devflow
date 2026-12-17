"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createProjectAction,
  updateProjectAction,
  archiveProjectAction,
  type ProjectActionState,
} from "@/modules/projects/project-actions";

export function ProjectForm({
  workspaceId,
  initialValues,
  onSuccess,
  onCancel,
  mode = "create",
}: {
  workspaceId: string;
  initialValues?: {
    name?: string;
    description?: string;
    dueDate?: string;
    status?: "ACTIVE" | "ARCHIVED";
    projectId?: string;
  };
  onSuccess?: (projectId?: string) => void;
  onCancel?: () => void;
  mode?: "create" | "edit" | "archive";
}) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? "");
  const [status, setStatus] = useState<"ACTIVE" | "ARCHIVED">(initialValues?.status ?? "ACTIVE");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode !== "archive" && !name.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      let result: ProjectActionState;

      if (mode === "create") {
        const formData = new FormData();
        formData.set("name", name);
        formData.set("description", description);
        formData.set("dueDate", dueDate);
        formData.set("status", status);

        result = await createProjectAction(workspaceId, { status: "idle" }, formData);
      } else if (mode === "edit") {
        if (!initialValues?.projectId) {
          setError("Project ID is required for editing");
          return;
        }
        const formData = new FormData();
        formData.set("name", name);
        formData.set("description", description);
        formData.set("dueDate", dueDate);
        formData.set("status", status);

        result = await updateProjectAction(
          workspaceId,
          initialValues.projectId,
          { status: "idle" },
          formData,
        );
      } else if (mode === "archive") {
        if (!initialValues?.projectId) {
          setError("Project ID is required for archiving");
          return;
        }
        result = await archiveProjectAction(workspaceId, initialValues.projectId, {
          status: "idle",
        });
      } else {
        result = { status: "error", message: "Invalid mode" };
      }

      if (result.status === "success") {
        if (onSuccess) onSuccess(result.projectId);
      } else {
        setError(result.message || "Failed to complete operation");
      }
    } catch {
      setError("Failed to complete operation");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create"
            ? "Create Project"
            : mode === "edit"
              ? "Edit Project"
              : "Archive Project"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          {mode !== "archive" ? (
            <>
              <div className="space-y-2">
                <label className="block text-sm font-medium">Project name</label>
                <Input
                  placeholder="e.g. Website Redesign"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Description</label>
                <Input
                  placeholder="What is this project about?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Due date</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Status</label>
                <Select
                  value={status}
                  onValueChange={(val) => setStatus(val as "ACTIVE" | "ARCHIVED")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="ARCHIVED">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <p>Are you sure you want to archive {initialValues?.name || "this project"}?</p>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              {mode === "create" ? "Create" : mode === "edit" ? "Update" : "Archive"}
            </Button>
            {onCancel && (
              <Button type="button" variant="secondary" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
