"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";

export interface TaskCardProps {
  task: {
    id: string;
    title: string;
    status: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
    description?: string | null;
  };
  onToggle?: (taskId: string, status: string) => void;
}

export function TaskCard({ task, onToggle }: TaskCardProps) {
  const statusLabels: Record<
    "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE",
    { label: string; className: string }
  > = {
    BACKLOG: { label: "Backlog", className: "bg-gray-100 text-gray-800" },
    TODO: { label: "To Do", className: "bg-blue-100 text-blue-800" },
    IN_PROGRESS: {
      label: "In Progress",
      className: "bg-yellow-100 text-yellow-800",
    },
    IN_REVIEW: { label: "In Review", className: "bg-purple-100 text-purple-800" },
    DONE: { label: "Done", className: "bg-green-100 text-green-800" },
  };

  const priorityLabels: Record<
    "LOW" | "MEDIUM" | "HIGH" | "URGENT",
    { label: string; className: string }
  > = {
    LOW: { label: "Low", className: "bg-gray-100 text-gray-800" },
    MEDIUM: { label: "Medium", className: "bg-blue-100 text-blue-800" },
    HIGH: { label: "High", className: "bg-orange-100 text-orange-800" },
    URGENT: { label: "Urgent", className: "bg-red-100 text-red-800" },
  };

  const statusInfo = statusLabels[task.status];
  const priorityInfo = priorityLabels[task.priority];

  return (
    <div
      className={cn(
        "relative rounded-md border p-3 transition-all duration-200 hover:shadow-sm",
        "group",
      )}
    >
      <div className="flex items-start gap-2">
        <Tag label={statusInfo.label} size="sm" />
        <div className="flex-1 min-w-0">
          <h3 className="font-medium line-clamp-2">{task.title}</h3>
          {task.description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-1">{task.description}</p>
          )}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <Tag label={priorityInfo.label} size="sm" />
        {onToggle && (
          <Button
            variant="ghost"
            size="sm"
            aria-label="Toggle status"
            onClick={() => onToggle(task.id, task.status)}
          >
            ↻
          </Button>
        )}
      </div>
    </div>
  );
}
