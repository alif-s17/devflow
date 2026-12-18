"use client";

import React from "react";
import { usePathname } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { getDashboardMetricsAction } from "@/modules/tasks/task-actions";

const STATUS_ORDER: readonly string[] = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const STATUS_LABELS: Record<string, string> = {
  BACKLOG: "Backlog",
  TODO: "To do",
  IN_PROGRESS: "In progress",
  IN_REVIEW: "In review",
  DONE: "Done",
};
const STATUS_BG: Record<string, string> = {
  BACKLOG: "bg-muted-foreground",
  TODO: "bg-primary",
  IN_PROGRESS: "bg-primary",
  IN_REVIEW: "bg-warning",
  DONE: "bg-success",
};

const PRIORITY_ORDER: readonly string[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};
const PRIORITY_BG: Record<string, string> = {
  LOW: "bg-muted-foreground",
  MEDIUM: "bg-primary",
  HIGH: "bg-warning",
  URGENT: "bg-danger",
};

type Metrics = {
  totalTasks: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  overdueTasks: number;
  upcomingTasks: number;
};

function BarRow({
  label,
  value,
  total,
  bg,
}: {
  label: string;
  value: number;
  total: number;
  bg: string;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-sm">{label}</span>
      <div className="flex-1 h-3 w-full rounded-full bg-border">
        <div className={`h-full rounded-full ${bg}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="w-8 shrink-0 text-right text-sm font-medium">{value}</span>
    </div>
  );
}

function ChartCard({
  title,
  rows,
  summary,
}: {
  title: string;
  rows: React.ReactNode[];
  summary: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="space-y-3">{rows}</div>
        <p className="pt-2 text-xs text-muted-foreground">{summary}</p>
      </CardContent>
    </Card>
  );
}

export default function WorkspaceAnalyticsPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3) ?? "";

  const [metrics, setMetrics] = React.useState<Metrics | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function loadMetrics() {
      if (!workspaceId) return;
      const result = await getDashboardMetricsAction(workspaceId);
      if (!result.ok) {
        setError(result.error || "Failed to load analytics.");
        setLoading(false);
        return;
      }
      if (result.metrics) setMetrics(result.metrics);
      setLoading(false);
    }
    loadMetrics();
  }, [workspaceId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8">
        <p className="text-primary">Loading analytics...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8">
        <p className="text-danger">{error}</p>
      </div>
    );
  }
  if (!metrics) {
    return (
      <div className="mx-auto max-w-6xl p-6 sm:p-8">
        <p className="text-primary">No analytics available</p>
      </div>
    );
  }

  const { totalTasks, byStatus, byPriority } = metrics;

  const statusRows = STATUS_ORDER.map((key) => {
    const value = byStatus[key] ?? 0;
    return (
      <BarRow
        key={key}
        label={STATUS_LABELS[key]}
        value={value}
        total={totalTasks}
        bg={STATUS_BG[key]}
      />
    );
  });

  const priorityRows = PRIORITY_ORDER.map((key) => {
    const value = byPriority[key] ?? 0;
    return (
      <BarRow
        key={key}
        label={PRIORITY_LABELS[key]}
        value={value}
        total={totalTasks}
        bg={PRIORITY_BG[key]}
      />
    );
  });

  const plural = (n: number) => (n === 1 ? "" : "s");
  const statusSummary = `Of ${totalTasks} task${plural(totalTasks)}, ${byStatus.DONE ?? 0} are done and ${byStatus.TODO ?? 0} are to do.`;
  const prioritySummary = `Priority mix: ${byPriority.HIGH ?? 0} high and ${byPriority.URGENT ?? 0} urgent of ${totalTasks} task${plural(totalTasks)}.`;

  return (
    <div className="mx-auto max-w-6xl p-6 sm:p-8">
      <h1 className="text-xl font-semibold mb-6">Analytics</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        <ChartCard title="Tasks by status" rows={statusRows} summary={statusSummary} />
        <ChartCard title="Tasks by priority" rows={priorityRows} summary={prioritySummary} />
      </div>
    </div>
  );
}
