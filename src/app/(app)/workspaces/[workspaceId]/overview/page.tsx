"use client";

import React, { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState } from "@/components/ui";
import { getDashboardMetricsAction } from "@/modules/tasks/task-actions";
import { cn } from "@/lib/utils";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeToReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}
function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
function getReducedMotionServerSnapshot() {
  return false;
}

export default function WorkspaceOverviewPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(2) ?? "";

  const [metrics, setMetrics] = React.useState<{
    totalTasks: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
    overdueTasks: number;
    upcomingTasks: number;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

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

  // UI_CONTEXT.md: Balanced expression level — soft depth, bento layout, small accents
  // Color tokens: --primary #4F46E5/#8B85F6, --success, --warning, --danger, --ai #7C3AED/#B794F6
  // Typography: Geist/Inter, scale 12–64px, weights 400/500/600
  // 4px grid, radius 14 for cards, motion 150–250ms with prefers-reduced-motion respect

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
    URGENT: "bg-danger/10",
  };

  const priorityText: Record<string, string> = {
    LOW: "text-muted-foreground",
    MEDIUM: "text-primary",
    HIGH: "text-warning",
    URGENT: "text-danger",
  };

  const barAnimation = reducedMotion
    ? "transition-colors"
    : "transition-[transform_150ms ease-out]";

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8 lg:p-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Card className="col-span-2 sm:col-span-2 lg:col-span-3 xl:col-span-4 p-6 sm:p-8 lg:p-8 border bg-background/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">
                <span className="text-primary">Loading dashboard metrics...</span>
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8 lg:p-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Card className="col-span-2 sm:col-span-2 lg:col-span-3 xl:col-span-4 p-6 sm:p-8 lg:p-8 border bg-background/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">
                <span className="text-danger">Error</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-danger">{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8 lg:p-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Card className="col-span-2 sm:col-span-2 lg:col-span-3 xl:col-span-4 p-6 sm:p-8 lg:p-8 border bg-background/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">
                <span className="text-muted-foreground">No metrics available</span>
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  const { totalTasks, byStatus, byPriority, overdueTasks, upcomingTasks } = metrics;

  return (
    <div className="mx-auto max-w-6xl p-6 sm:p-8 lg:p-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* My tasks tile - large */}
        <Card className="col-span-2 sm:col-span-2 lg:col-span-3 xl:col-span-4 p-6 sm:p-8 lg:p-8 border bg-background shadow-sm">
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
        {Object.entries(byStatus).map(([status, count]) => (
          <Card
            key={status}
            className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1 p-4 sm:p-4 lg:p-4 xl:p-4 border bg-background/50"
          >
            <CardHeader className="pb-2">
              <CardTitle className={cn(statusText[status], "text-xs")}>
                {statusLabels[status]} <span className="ml-1">{count}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="h-2 w-full rounded-full bg-border overflow-hidden"
                style={{ height: "2rem" }}
              >
                <div
                  className={`h-full rounded-full transition-colors ${statusText[status]} ${barAnimation}`}
                  style={{ width: count > 0 ? `${(count / totalTasks) * 100}%` : "0%" }}
                />
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Priority breakdown */}
        {Object.entries(byPriority).map(([priority, count]) => (
          <Card
            key={priority}
            className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1 p-4 sm:p-4 lg:p-4 xl:p-4 border bg-background/50"
          >
            <CardHeader className="pb-2">
              <CardTitle className={cn(priorityText[priority], "text-xs")}>
                {priorityLabels[priority]} <span className="ml-1">{count}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="h-2 w-full rounded-full bg-border overflow-hidden"
                style={{ height: "2rem" }}
              >
                <div
                  className={`h-full rounded-full transition-colors ${priorityText[priority]} ${barAnimation}`}
                  style={{ width: count > 0 ? `${(count / totalTasks) * 100}%` : "0%" }}
                />
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Overdue */}
        <Card className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1 p-4 sm:p-4 lg:p-4 xl:p-4 border bg-background/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-danger text-xs">
              Overdue <span className="ml-1">{overdueTasks}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="h-2 w-full rounded-full bg-border overflow-hidden"
              style={{ height: "2rem" }}
            >
              <div
                className={`h-full rounded-full transition-colors text-danger ${barAnimation}`}
                style={{ width: overdueTasks > 0 ? `${(overdueTasks / totalTasks) * 100}%` : "0%" }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Upcoming */}
        <Card className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1 p-4 sm:p-4 lg:p-4 xl:p-4 border bg-background/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-warning text-xs">
              Upcoming <span className="ml-1">{upcomingTasks}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="h-2 w-full rounded-full bg-border overflow-hidden"
              style={{ height: "2rem" }}
            >
              <div
                className={`h-full rounded-full transition-colors text-warning ${barAnimation}`}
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
