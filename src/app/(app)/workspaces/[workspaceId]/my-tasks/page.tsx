"use client";

import React from "react";
import { usePathname } from "next/navigation";

import { PlaceholderPage } from "@/components/app-shell/placeholder-page";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, User } from "lucide-react";
import { getMyTasksAction } from "@/modules/tasks/task-actions";
import type { TaskSummary } from "@/modules/tasks/task-service";

interface MyTasksFilters {
  status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
  search?: string;
  limit?: number;
  page?: number;
}

const statusLabels: Record<string, string> = {
  BACKLOG: "Backlog",
  TODO: "To do",
  IN_PROGRESS: "In progress",
  IN_REVIEW: "In review",
  DONE: "Done",
};

const statusColors: Record<string, string> = {
  BACKLOG: "bg-muted text-muted-foreground",
  TODO: "bg-primary/10 text-primary",
  IN_PROGRESS: "bg-primary/10 text-primary",
  IN_REVIEW: "bg-warning/10 text-warning",
  DONE: "bg-success/10 text-success",
};

const priorityLabels: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

const priorityColors: Record<string, string> = {
  LOW: "bg-muted text-muted-foreground",
  MEDIUM: "bg-primary/10 text-primary",
  HIGH: "bg-warning/10 text-warning",
  URGENT: "bg-destructive/10 text-destructive",
};

function formatDate(date: Date | null): string {
  if (!date) return "No due date";
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function TaskRow({ task }: { task: TaskSummary }) {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const isOverdue = task.dueDate && new Date(task.dueDate) < now && task.status !== "DONE";
  const isUpcoming =
    task.dueDate &&
    new Date(task.dueDate) >= now &&
    new Date(task.dueDate) <= sevenDaysFromNow &&
    task.status !== "DONE";

  return (
    <div className="flex items-center gap-4 p-4 bg-surface rounded-lg border border-border hover:bg-surface-raised transition-colors">
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-foreground truncate">{task.title}</h3>
        <p className="text-sm text-muted-foreground truncate mt-1">
          {task.description || "No description"}
        </p>
        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
          {task.projectId && (
            <span className="flex items-center gap-1">
              <span className="font-medium">Project:</span>
              <span>{task.projectId.slice(0, 8)}...</span>
            </span>
          )}
          {task.assignee && (
            <span className="flex items-center gap-1">
              <User className="size-3" />
              <span>{task.assignee.name}</span>
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Badge className={statusColors[task.status]}>{statusLabels[task.status]}</Badge>
        <Badge className={priorityColors[task.priority]}>{priorityLabels[task.priority]}</Badge>
        {task.label && <Badge variant="outline">{task.label}</Badge>}
        {task.dueDate && (
          <Badge
            className={
              isOverdue
                ? "bg-destructive/10 text-destructive"
                : isUpcoming
                  ? "bg-warning/10 text-warning"
                  : "bg-muted text-muted-foreground"
            }
            variant="outline"
          >
            <Calendar className="size-3 mr-1" />
            {formatDate(task.dueDate)}
          </Badge>
        )}
      </div>
    </div>
  );
}

export default function MyTasksPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3) ?? "";

  const [filters, setFilters] = React.useState<MyTasksFilters>({});
  const [tasks, setTasks] = React.useState<TaskSummary[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!workspaceId) return;
    async function loadTasks() {
      setLoading(true);
      setError(null);
      try {
        const result = await getMyTasksAction(workspaceId, filters);
        if (result.tasks) {
          setTasks(
            result.tasks.map((task) => ({
              ...task,
              label: task.label ?? "FEATURE",
            })),
          );
        }
        if (result.total !== undefined) setTotal(result.total);
        if (result.error) setError(result.error);
      } catch {
        setError("Failed to load tasks.");
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, [workspaceId, filters]);

  const handleFilterChange = (updates: Partial<MyTasksFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFilterChange({ search: e.target.value });
  };

  if (loading) {
    return (
      <PlaceholderPage
        eyebrow="Your workspace tasks"
        title="My tasks"
        description="See the work assigned to you and keep your next actions clear."
        nextStep="Tasks will appear here once loaded"
      >
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse h-16 bg-muted rounded-lg" />
          ))}
        </div>
      </PlaceholderPage>
    );
  }

  if (error) {
    return (
      <PlaceholderPage
        eyebrow="Your workspace tasks"
        title="My tasks"
        description="See the work assigned to you and keep your next actions clear."
        nextStep="Check your filters and try again"
      >
        <div className="text-center py-12">
          <p className="text-destructive">{error}</p>
        </div>
      </PlaceholderPage>
    );
  }

  return (
    <PlaceholderPage
      eyebrow="Your workspace tasks"
      title="My tasks"
      description="See the work assigned to you and keep your next actions clear."
      nextStep="Manage your assigned tasks"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium mb-1">Search</label>
                <Input
                  placeholder="Search tasks..."
                  value={filters.search ?? ""}
                  onChange={handleSearchChange}
                />
              </div>
              <div className="min-w-[180px]">
                <label className="block text-sm font-medium mb-1">Status</label>
                <Select
                  value={filters.status ?? ""}
                  onValueChange={(val) =>
                    handleFilterChange({
                      status: val as "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE",
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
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
              <div className="min-w-[180px]">
                <label className="block text-sm font-medium mb-1">Priority</label>
                <Select
                  value={filters.priority ?? ""}
                  onValueChange={(val) =>
                    handleFilterChange({ priority: val as "LOW" | "MEDIUM" | "HIGH" | "URGENT" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[180px]">
                <label className="block text-sm font-medium mb-1">Label</label>
                <Select
                  value={filters.label ?? ""}
                  onValueChange={(val) =>
                    handleFilterChange({ label: val as "FEATURE" | "BUG" | "CHORE" | "DOCS" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All labels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FEATURE">Feature</SelectItem>
                    <SelectItem value="BUG">Bug</SelectItem>
                    <SelectItem value="CHORE">Chore</SelectItem>
                    <SelectItem value="DOCS">Docs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div>
          <span className="text-xs font-medium text-muted-foreground">{total} tasks</span>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No tasks assigned to you. Tasks appear here when someone assigns them to you.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
            <div className="text-center text-sm text-muted-foreground py-4">
              {total > tasks.length && (
                <Button variant="outline" size="sm" disabled>
                  Showing {tasks.length} of {total} tasks
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </PlaceholderPage>
  );
}
