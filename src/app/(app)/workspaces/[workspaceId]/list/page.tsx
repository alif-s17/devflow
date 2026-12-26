"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { PlaceholderPage } from "@/components/app-shell/placeholder-page";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableRow, TableHeader, TableBody, TableCell, TableHead } from "@/components/ui/table";
import { getTasksWorkspaceAction } from "@/modules/tasks/task-actions";
import type { TaskSummary } from "@/modules/tasks/task-service";

interface ListFilters {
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

const statusBg: Record<string, string> = {
  BACKLOG: "bg-background",
  TODO: "bg-primary/10",
  IN_PROGRESS: "bg-primary/10",
  IN_REVIEW: "bg-warning/10",
  DONE: "bg-success/10",
};

const statusText: Record<string, string> = {
  BACKLOG: "text-muted-foreground",
  TODO: "text-primary",
  IN_PROGRESS: "text-primary",
  IN_REVIEW: "text-warning",
  DONE: "text-success",
};

const priorityLabels: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

const priorityBg: Record<string, string> = {
  LOW: "bg-background",
  MEDIUM: "bg-primary/10",
  HIGH: "bg-warning/10",
  URGENT: "bg-error/10",
};

const priorityText: Record<string, string> = {
  LOW: "text-muted-foreground",
  MEDIUM: "text-primary",
  HIGH: "text-warning",
  URGENT: "text-error",
};

const labelLabels: Record<string, string> = {
  FEATURE: "Feature",
  BUG: "Bug",
  CHORE: "Chore",
  DOCS: "Docs",
};

const columns = [
  { key: "title", header: "Task" },
  { key: "status", header: "Status" },
  { key: "priority", header: "Priority" },
  { key: "label", header: "Label" },
  { key: "assignee", header: "Assignee" },
  { key: "dueDate", header: "Due" },
] as const;

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs",
        statusBg[status] ?? "text-muted-foreground",
        statusText[status] ?? "text-foreground",
      )}
    >
      {statusLabels[status] ?? status}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs",
        priorityBg[priority] ?? "text-muted-foreground",
        priorityText[priority] ?? "text-foreground",
      )}
    >
      {priorityLabels[priority] ?? priority}
    </Badge>
  );
}

function LabelBadge({ label }: { label: string }) {
  const labelBg: Record<string, string> = {
    FEATURE: "bg-primary/10",
    BUG: "bg-error/10",
    CHORE: "bg-warning/10",
    DOCS: "bg-primary/10",
  };
  const labelText: Record<string, string> = {
    FEATURE: "text-primary",
    BUG: "text-error",
    CHORE: "text-warning",
    DOCS: "text-primary",
  };
  return (
    <Badge
      variant="outline"
      className={cn("text-xs", labelBg[label] ?? "bg-primary/10", labelText[label] ?? "text-primary")}
    >
      {labelLabels[label] ?? label}
    </Badge>
  );
}

export default function ListPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3) ?? "";

  const [filters, setFilters] = React.useState<ListFilters>({});

  const [, setTasks] = React.useState<TaskSummary[]>([]);
  const [total, setTotal] = React.useState<number>(0);

  React.useEffect(() => {
    if (!workspaceId) return;
    async function loadTasks() {
      const result = await getTasksWorkspaceAction(workspaceId, filters);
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

  const handleFilterChange = (updates: Partial<ListFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  return (
    <PlaceholderPage
      eyebrow="Project list"
      title="List"
      description="Review project work in a compact, sortable list"
      nextStep="Filtering and pagination will arrive with project and task data."
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <label className="block text-sm font-medium">Status</label>
          <Select
            value={filters.status ?? ""}
            onValueChange={(val) =>
              handleFilterChange({
                status:
                  val as
                    | "BACKLOG"
                    | "TODO"
                    | "IN_PROGRESS"
                    | "IN_REVIEW"
                    | "DONE",
              })
            }
            className="w-full lg:w-auto"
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

          <label className="block text-sm font-medium">Priority</label>
          <Select
            value={filters.priority ?? ""}
            onValueChange={(val) =>
              handleFilterChange({
                priority:
                  val as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
              })
            }
            className="w-full lg:w-auto"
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

          <label className="block text-sm font-medium">Label</label>
          <Select
            value={filters.label ?? ""}
            onValueChange={(val) =>
              handleFilterChange({
                label: val as "FEATURE" | "BUG" | "CHORE" | "DOCS",
              })
            }
            className="w-full lg:w-auto"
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

        <div>
          <label className="sr-only">Search</label>
          <Input
            placeholder="Search tasks..."
            value={filters.search ?? ""}
            onChange={(e) => handleFilterChange({ search: e.target.value })}
          />
          <p className="text-xs text-muted-foreground mt-2">{total} tasks found</p>
        </div>

        {total === 0 ? (
          <div className="empty-state">
            <svg
              className="mx-auto mb-3 h-8 w-8 text-muted-foreground"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M21 2l-2 8H5l-2-8H2v20h20v-2z" />
            </svg>
            <p className="text-muted-foreground text-sm">No tasks found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <Table>
            <TableHead>
              {columns.map((col) => (
                <TableRow key={col.key}>
                  <TableHead className="text-left">
                    {col.header}
                  </TableHead>
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id} className="hover:bg-primary/5 transition-colors">
                  <TableCell className="font-medium">
                    <div className="line-clamp-1">
                      {task.title}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={task.status} />
                  </TableCell>
                  <TableCell>
                    <PriorityBadge priority={task.priority} />
                  </TableCell>
                  <TableCell>
                    <LabelBadge label={task.label ?? "FEATURE"} />
                  </TableCell>
                  <TableCell>
                    {task.assignee
                      ? (
                        <Badge variant="outline" className="text-xs">
                          {task.assignee.name ?? "Unassigned"}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">Unassigned</span>
                      )}
                  </TableCell>
                  <TableCell>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </PlaceholderPage>
  );
}