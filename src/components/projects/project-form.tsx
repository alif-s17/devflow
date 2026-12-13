"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ProjectForm({
  workspaceId,
  initialValues,
  onSuccess,
  mode,
}: {
  workspaceId: string;
  initialValues?: {
    name?: string;
    description?: string;
    dueDate?: string;
    status?: "ACTIVE" | "ARCHIVED";
    projectId?: string;
  };
  onSuccess?: (projectId: string) => void;
  mode?: "create" | "edit" | "archive";
}) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? "");
  const [status, setStatus] = useState(initialValues?.status ?? "ACTIVE");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialValues?.projectId && mode === "edit") {
      // Project will be loaded by the parent component
    }
  }, [initialValues, mode]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      "use server";

      let result: { status: "success" | "error"; message?: string; projectId?: string };

      switch (mode) {
        case "create": {
          const formData = new FormData();
          formData.set("name", name);
          formData.set("description", description || "");
          formData.set("dueDate", dueDate || "");
          formData.set("status", status);

          const createResult = await createProjectAction(workspaceId, {
            status: "idle",
          }, formData);

          result = createResult as { status: "success" | "error"; message?: string; projectId?: string };
          break;
        }
        case "edit": {
          if (!initialValues?.projectId) {
            setError("Project ID is required for editing");
            return;
          }
          const formData = new FormData();
          formData.set("name", name);
          formData.set("description", description || "");
          formData.set("dueDate", dueDate || "");
          formData.set("status", status);

          const updateResult = await updateProjectAction(
            workspaceId,
            initialValues.projectId,
            {
              status: "idle",
            },
            formData
          );

          result = updateResult as {
            status: "success" | "error";
            message?: string;
            projectId?: string;
          };
          break;
        }
        case "archive": {
          if (!initialValues?.projectId) {
            setError("Project ID is required for archiving");
            return;
          }
          const formData = new FormData();
          formData.set("status", "ARCHIVED");

          const archiveResult = await archiveProjectAction(
            workspaceId,
            initialValues.projectId,
            {
              status: "idle",
            }
          );

          result = archiveResult as {
            status: "success" | "error";
            message?: string;
            projectId?: string;
          };
          break;
        }
        default:
          result = { status: "error", message: "Invalid mode" };
      }

      if (result.status === "success" && onSuccess) {
        onSuccess(result.projectId);
      } else {
        setError(result.message || "Failed to complete operation");
      }
    } catch (err) {
      setError("Failed to complete operation");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "create" ? "Create Project" : mode === "edit" ? "Edit Project" : "Archive Project"}</CardTitle>
      </CardHeader>
      <CardContent>
        {!error && (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium">Project name</label>
              <Input
                placeholder="e.g. Website Redesign"
                value={name}
                onChange={(e) => setName(e.target.value as string)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">Description</label>
              <Input
                placeholder="What is this project about?"
                value={description}
                onChange={(e) => setDescription(e.target.value as string)}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">Due date</label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value as string)} />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium">Status</label>
              <Select>
                <SelectTrigger>
                  <SelectValue defaultValue={status} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="ARCHIVED">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                {mode === "create" ? "Create" : mode === "edit" ? "Update" : "Archive"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {}}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
        {error && (
          <p className="mt-2 text-sm text-destructive">{error}</p>
        )}
      </CardContent>
    </Card>
  );
}