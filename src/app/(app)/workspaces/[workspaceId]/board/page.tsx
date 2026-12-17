"use client";

import React, { useEffect, useState } from "react";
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
import { getTasksWorkspaceAction, updateTaskAction } from "@/modules/tasks/task-actions";
import type { TaskSummary } from "@/modules/tasks/task-service";
import { TaskCard } from "@/components/tasks/task-card";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface BoardFilters {
  status?: "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  label?: "FEATURE" | "BUG" | "CHORE" | "DOCS";
  search?: string;
  limit?: number;
  page?: number;
}

interface SortableTaskCardProps {
  task: TaskSummary & { label: string };
}

function SortableTaskCard({ task }: SortableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const dragStyle = isDragging ? "rotate-[1deg] shadow-md" : "rotate-0 shadow-sm";

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-md border p-3 transition-all duration-200 hover:shadow-sm ${dragStyle}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="flex items-start gap-2 cursor-grab active:cursor-grabbing"
      >
        <TaskCard
          task={{
            id: task.id,
            title: task.title,
            status: task.status,
            priority: task.priority,
            label: task.label,
            description: task.description,
          }}
        />
      </div>
    </div>
  );
}

const columns = [
  { id: "BACKLOG", title: "Backlog" },
  { id: "TODO", title: "To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "IN_REVIEW", title: "In Review" },
  { id: "DONE", title: "Done" },
] as const;

export default function BoardPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3) ?? "";

  const [filters, setFilters] = useState<BoardFilters>({});
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleDragStart = () => {
    setDraggedId(null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedId(null);

    if (!active || !over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (!overId || activeId === overId) return;

    // Get the task data from the active element
    const activeTask = tasks.find((t) => t.id === activeId);
    const overTask = tasks.find((t) => t.id === overId);

    if (!activeTask || !overTask) return;

    const activeColumn = activeTask.status;
    const overColumn = overTask.status;

    const activeIndex = tasks.findIndex((t) => t.id === activeId);
    const overIndex = tasks.findIndex((t) => t.id === overId);

    if (activeIndex === -1 || overIndex === -1) return;

    const newTasks = [...tasks];

    if (activeColumn === overColumn) {
      // Same column: reorder by swapping positions with the item at the drop index
      const [removed] = newTasks.splice(activeIndex, 1);
      newTasks.splice(overIndex, 0, { ...removed });
    } else {
      // Cross-column: move the task to the target column and put it at the drop index
      const [removed] = newTasks.splice(activeIndex, 1);
      newTasks.splice(overIndex, 0, { ...removed, status: overColumn });
    }

    // Compute positions: 0-based index within each column's filtered order
    const tasksWithPosition = newTasks.map((task) => {
      const columnIndex = newTasks.filter((t) => t.status === task.status).indexOf(task);
      return { ...task, position: columnIndex };
    });

    setTasks(tasksWithPosition);

    // Persist status/order changes; roll back optimistic state on failure
    const position = tasksWithPosition.find((t) => t.id === activeId)?.position ?? 0;

    const fd = new FormData();
    fd.set("position", String(position));
    fd.set("status", overColumn === activeColumn ? activeColumn : overColumn);

    const result = await updateTaskAction(workspaceId, activeId, { status: "idle" }, fd);

    if (result.status === "error") {
      setTasks(tasks);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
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

  const draggedTask = draggedId ? tasks.find((t) => t.id === draggedId) : undefined;

  const handleFilterChange = (updates: Partial<BoardFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  return (
    <PlaceholderPage
      eyebrow="Project board"
      title="Board"
      description="Move work through a simple visual flow"
      nextStep="Drag and drop tasks between columns to update their status."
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
              handleFilterChange({
                priority: val as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
              })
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
              handleFilterChange({
                label: val as "FEATURE" | "BUG" | "CHORE" | "DOCS",
              })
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

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {columns.map((column) => (
            <div key={column.id} className="group">
              <h2 className="text-sm font-medium text-muted-foreground mb-2">{column.title}</h2>
              <SortableContext
                items={tasks.filter((t) => t.status === column.id).map((t) => t.id)}
                strategy={verticalListSortingStrategy}
              >
                {tasks
                  .filter((task) => task.status === column.id)
                  .map((task) => (
                    <SortableTaskCard
                      key={task.id}
                      task={{ ...task, label: task.label ?? "FEATURE" }}
                    />
                  ))}
              </SortableContext>
            </div>
          ))}
        </div>
        {draggedId && draggedTask ? (
          <DragOverlay transition="transform 0.2s ease-out">
            <div className="w-full max-w-sm rounded-md border border-dashed p-3 shadow-lg rotate-[1deg] bg-white">
              <TaskCard task={draggedTask} />
            </div>
          </DragOverlay>
        ) : null}
      </DndContext>
    </PlaceholderPage>
  );
}
