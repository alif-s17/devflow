"use client";

import { useState, useEffect } from "react";
import { Dialog } from "@/components/ui/dialog";
import {
  getTaskAction,
  createCommentAction,
  getCommentsAction,
  getActivitiesAction,
} from "@/modules/tasks/task-actions";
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
  const [comments, setComments] = useState<
    { id: string; content: string; createdAt: string; user: { name: string | null } }[]
  >([]);
  const [activities, setActivities] = useState<
    {
      id: string;
      type: string;
      createdAt: string;
      user: { name: string | null };
      metadata?: Record<string, unknown>;
    }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [commentContent, setCommentContent] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    async function loadTask() {
      if (!open || !taskId) return;
      setLoading(true);
      try {
        const result = await getTaskAction(workspaceId, taskId);
        if (result.task) setTask({ ...result.task, label: result.task.label ?? "FEATURE" });
        const commentsResult = await getCommentsAction(workspaceId, taskId);
        setComments(
          (commentsResult.comments ?? []).map((c) => ({
            id: c.id,
            content: c.content,
            createdAt: c.createdAt.toISOString(),
            user: { name: c.user.name },
          })),
        );
        const activitiesResult = await getActivitiesAction(workspaceId, taskId);
        setActivities(
          (activitiesResult.activities ?? []).map((a) => ({
            id: a.id,
            type: a.type,
            createdAt: a.createdAt.toISOString(),
            user: { name: a.user?.name ?? null },
            metadata: a.metadata as Record<string, unknown> | undefined,
          })),
        );
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    }
    loadTask();
  }, [open, taskId, workspaceId]);

  const handleCommentSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setCommentError("");
    if (!commentContent.trim()) {
      setCommentError("Comment content is required.");
      return;
    }
    setCommentLoading(true);
    try {
      const result = await createCommentAction(
        workspaceId,
        taskId!,
        {
          status: "idle",
        },
        new FormData(event.currentTarget as HTMLFormElement),
      );
      if (result.status === "success") {
        setCommentContent("");
        const commentsResult = await getCommentsAction(workspaceId, taskId!);
        setComments(
          (commentsResult.comments ?? []).map((c) => ({
            id: c.id,
            content: c.content,
            createdAt: c.createdAt.toISOString(),
            user: { name: c.user.name },
          })),
        );
      } else {
        setCommentError(result.message || "Failed to add comment.");
      }
    } catch {
      setCommentError("Failed to add comment.");
    } finally {
      setCommentLoading(false);
    }
  };

  const formatActivityType = (type: string) => {
    switch (type) {
      case "TASK_CREATED":
        return "Created";
      case "TASK_UPDATED":
        return "Updated";
      case "TASK_DELETED":
        return "Deleted";
      case "COMMENT_CREATED":
        return "Comment";
      default:
        return type;
    }
  };

  const formatActivityMessage = (type: string, metadata?: Record<string, unknown>) => {
    switch (type) {
      case "TASK_CREATED":
        return `Created task "${metadata?.title ?? ""}" (${metadata?.status ?? ""})`;
      case "TASK_UPDATED":
        return `Updated task "${metadata?.title ?? ""}" to ${metadata?.status ?? ""}`;
      case "TASK_DELETED":
        return `Deleted task "${metadata?.title ?? ""}"`;
      case "COMMENT_CREATED":
        return `Added a comment: "${metadata?.content ?? ""}"`;
      default:
        return type;
    }
  };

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

              <div className="border-t pt-4">
                <div className="flex items-baseline gap-2">
                  <h4 className="font-semibold text-muted-foreground">Comments</h4>
                  {comments.length > 0 && (
                    <span className="text-xs font-medium text-muted-foreground">
                      {comments.length}
                    </span>
                  )}
                </div>
                {comments.length > 0 ? (
                  <ul className="space-y-3 mt-2">
                    {comments.map((c) => (
                      <li key={c.id} className="text-sm">
                        <p className="font-medium text-xs text-muted-foreground">
                          {c.user?.name ?? "Unknown user"}
                        </p>
                        <p className="mt-1">{c.content}</p>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {new Date(c.createdAt).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">No comments yet.</p>
                )}
                <form onSubmit={handleCommentSubmit} className="mt-4 flex flex-col gap-2" action="">
                  {/* Activity History */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold text-muted-foreground mb-2">Activity</h4>
                    {activities.length > 0 ? (
                      <ul className="space-y-3">
                        {activities.map((a) => (
                          <li key={a.id} className="text-sm">
                            <div className="flex items-baseline gap-2">
                              <span className="font-medium text-xs text-muted-foreground">
                                {a.user?.name ?? "Unknown user"}
                              </span>
                              <span className="text-xs px-1.5 py-0.5 bg-secondary rounded">
                                {formatActivityType(a.type)}
                              </span>
                            </div>
                            <p className="mt-1 text-muted-foreground">
                              {formatActivityMessage(a.type, a.metadata)}
                            </p>
                            <p className="mt-1 text-[10px] text-muted-foreground">
                              {new Date(a.createdAt).toLocaleString()}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-muted-foreground">No activity yet.</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="comment-content"
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Add a comment
                    </label>
                    <textarea
                      id="comment-content"
                      name="content"
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      placeholder="Write a comment..."
                      className="min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={commentLoading}
                      aria-invalid={commentError ? true : undefined}
                      aria-describedby={commentError ? "comment-error" : undefined}
                    />
                    {commentError && (
                      <p id="comment-error" className="text-xs text-danger">
                        {commentError}
                      </p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    disabled={commentLoading || !commentContent.trim()}
                    className="w-fit"
                  >
                    {commentLoading ? "Posting..." : "Post"}
                  </Button>
                </form>
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="py-4 text-sm text-destructive">Task not found or failed to load.</p>
      )}
    </Dialog>
  );
}
