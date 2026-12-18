"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState } from "@/components/ui";
import { getDashboardMetricsAction } from "@/modules/tasks/task-actions";

export default function WorkspaceOverviewPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3) ?? "";

  const [metrics, setMetrics] = React.useState<{
    totalTasks: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
    overdueTasks: number;
    upcomingTasks: number;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function loadMetrics() {
      if (!workspaceId) return;
      const result = await getDashboardMetricsAction(workspaceId);
      if (!result.ok) {
        setError(result.error || "Failed to load dashboard metrics.");
        setLoading(false);
        return;
      }
      if (result.metrics) {
        setMetrics(result.metrics);
      }
      setLoading(false);
    }
    loadMetrics();
  }, [workspaceId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8">
        <p className="text-primary">Loading dashboard metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8">
        <p className="text-error">{error}</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8">
        <p className="text-primary">No metrics available</p>
      </div>
    );
  }

  const { totalTasks, byStatus, byPriority, overdueTasks, upcomingTasks } = metrics;

  return (
    <div className="mx-auto max-w-6xl p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* My tasks tile - large */}
        <Card className="col-span-2 sm:col-span-2 lg:col-span-3 xl:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">
              <span className="text-primary">My tasks</span>
              <span className="text-muted-foreground ml-2">({totalTasks})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Total</span>
                <span className="font-medium">{totalTasks}</span>
              </div>
              {totalTasks === 0 && (
                <EmptyState
                  title="No tasks yet"
                  description="Create your first task to track progress."
                  action={<Button variant="secondary">Add first task</Button>}
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Status breakdown */}
        {Object.entries(byStatus).map(([status, count]) => {
          const statusLabels: Record<string, string> = {
            BACKLOG: "Backlog",
            TODO: "To do",
            IN_PROGRESS: "In progress",
            IN_REVIEW: "In review",
            DONE: "Done",
          };
          const statusColors: Record<string, string> = {
            BACKLOG: "text-muted-foreground",
            TODO: "text-primary",
            IN_PROGRESS: "text-primary",
            IN_REVIEW: "text-warning",
            DONE: "text-success",
          };

          return (
            <Card key={status} className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1">
              <CardHeader className="pb-1">
                <CardTitle className={statusColors[status]}>
                  {statusLabels[status]} <span className="text-xs ml-1">({count})</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-4 w-full rounded-full bg-border">
                  <div
                    className={`h-full rounded-full transition-colors ${statusColors[status]}`}
                    style={{ width: count > 0 ? `${(count / totalTasks) * 100}%` : "0%" }}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Priority breakdown */}
        {Object.entries(byPriority).map(([priority, count]) => {
          const priorityLabels: Record<string, string> = {
            LOW: "Low",
            MEDIUM: "Medium",
            HIGH: "High",
            URGENT: "Urgent",
          };
          const priorityColors: Record<string, string> = {
            LOW: "text-muted-foreground",
            MEDIUM: "text-primary",
            HIGH: "text-warning",
            URGENT: "text-error",
          };

          return (
            <Card key={priority} className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1">
              <CardHeader className="pb-1">
                <CardTitle className={priorityColors[priority]}>
                  {priorityLabels[priority]} <span className="text-xs ml-1">({count})</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-4 w-full rounded-full bg-border">
                  <div
                    className={`h-full rounded-full transition-colors ${priorityColors[priority]}`}
                    style={{ width: count > 0 ? `${(count / totalTasks) * 100}%` : "0%" }}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Overdue */}
        <Card className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1">
          <CardHeader className="pb-1">
            <CardTitle className="text-error">
              Overdue <span className="text-xs ml-1">({overdueTasks})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-4 w-full rounded-full bg-border">
              <div
                className="h-full rounded-full transition-colors text-error"
                style={{ width: overdueTasks > 0 ? `${(overdueTasks / totalTasks) * 100}%` : "0%" }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Upcoming */}
        <Card className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1">
          <CardHeader className="pb-1">
            <CardTitle className="text-warning">
              Upcoming <span className="text-xs ml-1">({upcomingTasks})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-4 w-full rounded-full bg-border">
              <div
                className="h-full rounded-full transition-colors text-warning"
                style={{
                  width: upcomingTasks > 0 ? `${(upcomingTasks / totalTasks) * 100}%` : "0%",
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
