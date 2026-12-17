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
import { getTasksAction } from "@/modules/tasks/task-actions";
import type { TaskSummary } from "@/modules/tasks/task-service";

interface BoardFilters {
  status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
  search?: string;
  limit?: number;
  page?: number;
}

export default function BoardPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3) ?? "";

  const [filters, setFilters] = React.useState<BoardFilters>({});
  const [, setTasks] = React.useState<TaskSummary[]>([]);
  const [total, setTotal] = React.useState<number>(0);

  React.useEffect(() => {
    if (!workspaceId) return;
    async function loadTasks() {
      const result = await getTasksAction(workspaceId, "", filters);
      if (result.tasks) {
        setTasks(
          result.tasks.map((task) => ({
            ...task,
            label: task.label ?? "FEATURE",
          })),
        );
      }
      if (result.total !== undefined) setTotal(result.total);
    }
    loadTasks();
  }, [workspaceId, filters]);

  const handleFilterChange = (updates: Partial<BoardFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  return (
    <PlaceholderPage
      eyebrow="Project board"
      title="Board"
      description="Move work through a simple visual flow"
      nextStep="Kanban columns and task cards will be introduced in the Kanban unit."
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">Status</label>
          <Select
            value={filters.status ?? ""}
            onValueChange={(val) =>
              handleFilterChange({
                status: val as "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE",
              })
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
            value={filters.priority ?? ""}
            onValueChange={(val) =>
              handleFilterChange({ priority: val as "LOW" | "MEDIUM" | "HIGH" | "URGENT" })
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
            value={filters.label ?? ""}
            onValueChange={(val) =>
              handleFilterChange({ label: val as "FEATURE" | "BUG" | "CHORE" | "DOCS" })
            }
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
      </div>

      <div className="mt-4">
        <label className="block text-sm font-medium">Search</label>
        <Input
          placeholder="Search tasks..."
          value={filters.search ?? ""}
          onChange={(e) => handleFilterChange({ search: e.target.value })}
        />
        <p className="text-xs text-muted-foreground mt-2">{total} tasks found</p>
      </div>
    </PlaceholderPage>
  );
}
