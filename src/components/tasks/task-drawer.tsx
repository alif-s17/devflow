"use client";

import { useState, useEffect } from "react";
import { Dialog } from "@/components/ui/dialog";
import { getTaskAction } from "@/modules/tasks/task-actions";
import { Button } from "@/components/ui/button";
import { TaskForm } from "./task-form";
import type { TaskSummary } from "@/modules/tasks/task-service";

export function TaskDrawer({
  workspaceId,
  projectId,
  taskId,
  open,
  onOpenChange,
  onUpdate,
}: {
  workspaceId: string;
  projectId: string;
  taskId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate?: () => void;
}) {
  const [task, setTask] = useState<TaskSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    async function loadTask() {
      if (!open || !taskId) return;
      setLoading(true);
      try {
        const result = await getTaskAction(workspaceId, taskId);
        if (result.task) setTask({ ...result.task, label: result.task.label ?? "FEATURE" });
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    }
    loadTask();
  }, [open, taskId, workspaceId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={task ? task.title : "Task Details"}>
      {loading ? (
        <p className="py-4 text-sm text-muted-foreground">Loading task details...</p>
      ) : task ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-xs uppercase font-semibold px-2 py-1 bg-secondary rounded">
                {task.status ?? "BACKLOG"}
              </span>
              <span className="ml-2 text-xs uppercase font-semibold px-2 py-1 bg-secondary rounded">
                {task.priority ?? "LOW"}
              </span>
            </div>
            <Button variant="secondary" onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? "Cancel Edit" : "Edit Task"}
            </Button>
          </div>

          {isEditing ? (
            <TaskForm
              workspaceId={workspaceId}
              projectId={projectId}
              mode="edit"
              initialValues={{
                title: task.title,
                description: task.description ?? "",
                status: task.status ?? "BACKLOG",
                priority: task.priority ?? "LOW",
                label: task.label ?? "FEATURE",
                assigneeId: task.assigneeId,
                dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
                taskId: task.id,
              }}
              onSuccess={() => {
                setIsEditing(false);
                if (onUpdate) onUpdate();
                onOpenChange(false);
              }}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold text-muted-foreground">Description</h4>
                <p className="mt-1">{task.description || "No description provided."}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div>
                  <span className="font-semibold text-muted-foreground">Assignee</span>
                  <p>{task.assignee?.name || "Unassigned"}</p>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground">Due Date</span>
                  <p>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                  </p>
                </div>
              </div>

              {task.subtasks && task.subtasks.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-muted-foreground mb-2">Subtasks</h4>
                  <ul className="space-y-1">
                    {task.subtasks.map((sub: { id: string; title: string; status: string }) => (
                      <li
                        key={sub.id}
                        className="text-xs flex items-center justify-between p-2 bg-secondary/50 rounded"
                      >
                        <span>{sub.title}</span>
                        <span className="font-semibold">{sub.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className="py-4 text-sm text-destructive">Task not found or failed to load.</p>
      )}
    </Dialog>
  );
}
