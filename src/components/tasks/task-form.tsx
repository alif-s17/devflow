"use client";

import { useState, useEffect } from "react";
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
  createTaskAction,
  updateTaskAction,
  deleteTaskAction,
  type TaskActionState,
} from "@/modules/tasks/task-actions";
import { requireSession } from "@/lib/session";
import { getWorkspaceMembers } from "@/modules/workspaces/member-service";

// This component is called by pages in [workspaceId]/board/ or [workspaceId]/list/ to allow users to create, edit, or delete tasks.
// No existing component serves this purpose for task management.
// It reads from/writes to the Task model via task-actions.ts.
// User instruction: Complete U5.3 - Task create, edit, delete functionality.

export function TaskForm({
  workspaceId,
  projectId,
  initialValues,
  onSuccess,
  onCancel,
  mode = "create",
}: {
  workspaceId: string;
  projectId: string;
  initialValues?: {
    title?: string;
    description?: string;
    status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    assigneeId?: string | null;
    dueDate?: string;
    taskId?: string;
  };
  onSuccess?: (taskId?: string) => void;
  onCancel?: () => void;
  mode?: "create" | "edit" | "delete";
}) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [status, setStatus] = useState<"BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE">(
    initialValues?.status ?? "TODO",
  );
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">(
    initialValues?.priority ?? "MEDIUM",
  );
  const [label, setLabel] = useState<"FEATURE" | "BUG" | "CHORE" | "DOCS">(
    initialValues?.label ?? "FEATURE",
  );
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? "");
  const [assigneeId, setAssigneeId] = useState<string | null>(initialValues?.assigneeId ?? null);
  const [error, setError] = useState<string | null>(null);
  const [members, setMembers] = useState<{ userId: string; name: string; email: string }[]>([]);

  useEffect(() => {
    async function loadMembers() {
      try {
        const session = await requireSession();
        const fetchedMembers = await getWorkspaceMembers(session.user.id, workspaceId);
        setMembers(fetchedMembers);
      } catch {
        // Silently fail - members will show empty select
      }
    }
    loadMembers();
  }, [workspaceId]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode !== "delete" && !title.trim()) {
      setError("Task title is required");
      return;
    }

    try {
      let result: TaskActionState;

      if (mode === "create") {
        const formData = new FormData();
        formData.set("title", title);
        formData.set("description", description);
        formData.set("status", status);
        formData.set("priority", priority);
        formData.set("label", label);
        formData.set("dueDate", dueDate);
        formData.set("assigneeId", assigneeId ?? "");

        result = await createTaskAction(workspaceId, projectId, { status: "idle" }, formData);
      } else if (mode === "edit") {
        if (!initialValues?.taskId) {
          setError("Task ID is required for editing");
          return;
        }
        const formData = new FormData();
        formData.set("title", title);
        formData.set("description", description);
        formData.set("status", status);
        formData.set("priority", priority);
        formData.set("label", label);
        formData.set("dueDate", dueDate);
        formData.set("assigneeId", assigneeId ?? "");

        result = await updateTaskAction(
          workspaceId,
          initialValues.taskId,
          { status: "idle" },
          formData,
        );
      } else if (mode === "delete") {
        if (!initialValues?.taskId) {
          setError("Task ID is required for deletion");
          return;
        }
        result = await deleteTaskAction(workspaceId, initialValues.taskId, { status: "idle" });
      } else {
        result = { status: "error", message: "Invalid mode" };
      }

      if (result.status === "success") {
        if (onSuccess) onSuccess(result.taskId);
      } else {
        setError(result.message || "Failed to complete task operation");
      }
    } catch {
      setError("Failed to complete task operation");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create" ? "Create Task" : mode === "edit" ? "Edit Task" : "Delete Task"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          {mode !== "delete" ? (
            <>
              <div className="space-y-2">
                <label className="block text-sm font-medium">Task title</label>
                <Input
                  placeholder="e.g. Implement user authentication"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Description</label>
                <Input
                  placeholder="Task details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Status</label>
                  <Select
                    value={status}
                    onValueChange={(val) =>
                      setStatus(val as "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BACKLOG">Backlog</SelectItem>
                      <SelectItem value="TODO">To Do</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="IN_REVIEW">In Review</SelectItem>
                      <SelectItem value="DONE">Done</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">Priority</label>
                  <Select
                    value={priority}
                    onValueChange={(val) =>
                      setPriority(val as "LOW" | "MEDIUM" | "HIGH" | "URGENT")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">Label</label>
                  <Select
                    value={label}
                    onValueChange={(val) => setLabel(val as "FEATURE" | "BUG" | "CHORE" | "DOCS")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FEATURE">Feature</SelectItem>
                      <SelectItem value="BUG">Bug</SelectItem>
                      <SelectItem value="CHORE">Chore</SelectItem>
                      <SelectItem value="DOCS">Docs</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">Assignee</label>
                  <Select
                    value={assigneeId ?? ""}
                    onValueChange={(val) =>
                      setAssigneeId(val === "" ? null : (val as string | null))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Unassigned</SelectItem>
                      {members.map((member) => (
                        <SelectItem key={member.userId} value={member.userId}>
                          {member.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Due date</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </>
          ) : (
            <p>Are you sure you want to delete {initialValues?.title || "this task"}?</p>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              {mode === "create" ? "Create Task" : mode === "edit" ? "Update Task" : "Delete Task"}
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
