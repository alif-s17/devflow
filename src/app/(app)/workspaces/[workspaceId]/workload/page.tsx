"use client";

import React from "react";
import { usePathname } from "next/navigation";

import { PlaceholderPage } from "@/components/app-shell/placeholder-page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";
import { getTeamWorkloadAction } from "@/modules/tasks/task-actions";
import type { TaskSummary } from "@/modules/tasks/task-service";

const STATUS_ORDER: readonly string[] = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];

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

type AssigneeLoad = {
  id: string;
  name: string;
  image?: string | null;
  byStatus: Record<string, number>;
  total: number;
};

function memberLoad(tasks: TaskSummary[]): AssigneeLoad[] {
  const byMember = new Map<string, AssigneeLoad>();
  const unassigned: AssigneeLoad = {
    id: "unassigned",
    name: "Unassigned",
    byStatus: {},
    total: 0,
  };

  for (const task of tasks) {
    const key = task.assignee ? task.assignee.id : "unassigned";
    let load = byMember.get(key);
    if (!load) {
      load = {
        id: key,
        name: task.assignee ? task.assignee.name : "Unassigned",
        image: task.assignee?.image ?? undefined,
        byStatus: {},
        total: 0,
      };
      if (task.assignee) byMember.set(key, load);
    }

    const status = task.status;
    load.byStatus[status] = (load.byStatus[status] ?? 0) + 1;
    load.total += 1;

    if (!task.assignee) {
      unassigned.byStatus[status] = (unassigned.byStatus[status] ?? 0) + 1;
      unassigned.total += 1;
    }
  }

  const loads = Array.from(byMember.values());
  loads.sort((a, b) => b.total - a.total);

  if (unassigned.total > 0) loads.push(unassigned);
  return loads;
}

export default function WorkloadPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3) ?? "";

  const [tasks, setTasks] = React.useState<TaskSummary[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!workspaceId) return;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await getTeamWorkloadAction(workspaceId);
        if (result.tasks) {
          setTasks(
            result.tasks.map((task) => ({
              ...task,
              label: task.label ?? "FEATURE",
            })),
          );
        }
        if (result.error) setError(result.error);
      } catch {
        setError("Failed to load workload.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [workspaceId]);

  const loads = memberLoad(tasks);

  if (loading) {
    return (
      <PlaceholderPage
        eyebrow="Team workload"
        title="Team workload"
        description="See how work is distributed across your team."
        nextStep="Workload will appear here once loaded"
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
        eyebrow="Team workload"
        title="Team workload"
        description="See how work is distributed across your team."
        nextStep="Check your filters and try again"
      >
        <div className="text-center py-12">
          <p className="text-destructive">{error}</p>
        </div>
      </PlaceholderPage>
    );
  }

  const totalTasks = loads.reduce((sum, load) => sum + load.total, 0);

  return (
    <PlaceholderPage
      eyebrow="Team workload"
      title="Team workload"
      description="See how work is distributed across your team."
      nextStep="Balance assignments across the team"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              {loads.length} team member{loads.length === 1 ? "" : "s"}
            </span>
            <h1 className="text-xl font-semibold">{totalTasks} task{totalTasks === 1 ? "" : "s"}</h1>
          </div>
          <Button variant="outline" size="sm" disabled>
            Refresh
          </Button>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Workload by person</CardTitle>
          </CardHeader>
          <CardContent>
            {loads.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No tasks to distribute.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b text-xs text-muted-foreground">
                      <th className="pb-3 font-medium">Member</th>
                      {STATUS_ORDER.map((status) => (
                        <th
                          key={status}
                          className="pb-3 text-xs font-medium text-muted-foreground text-right"
                        >
                          {statusLabels[status]}
                        </th>
                      ))}
                      <th className="pb-3 text-xs font-medium text-muted-foreground text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loads.map((load) => (
                      <tr
                        key={load.id}
                        className="border-b hover:bg-surface-raised transition-colors"
                      >
                        <td className="pb-3">
                          <div className="flex items-center gap-2">
                            {load.image ? (
                              <img
                                src={load.image}
                                alt={load.name}
                                className="size-8 rounded-full"
                              />
                            ) : (
                              <div className="size-8 rounded-full bg-surface-raised flex items-center justify-center">
                                <User className="size-4 text-muted-foreground" />
                              </div>
                            )}
                            <span className="font-medium">{load.name}</span>
                          </div>
                        </td>
                        {STATUS_ORDER.map((status) => (
                          <td
                            key={status}
                            className="pb-3 text-right"
                          >
                            <Badge className={statusColors[status]}>
                              {load.byStatus[status] ?? 0}
                            </Badge>
                          </td>
                        ))}
                        <td className="pb-3 font-medium text-right">{load.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PlaceholderPage>
  );
}
