"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { WorkspaceSwitcher } from "@/components/app-shell/workspace-switcher";
import type { WorkspaceSummary } from "@/modules/workspaces/workspace-service";

type IconName =
  | "analytics"
  | "board"
  | "chevron"
  | "grid"
  | "list"
  | "menu"
  | "overdue"
  | "plus"
  | "search"
  | "settings"
  | "tasks"
  | "workload"
  | "x";

const navigation = [
  { path: "overview", label: "Overview", icon: "grid" as const },
  { path: "projects", label: "Projects", icon: "board" as const },
  { path: "my-tasks", label: "My tasks", icon: "tasks" as const },
  { path: "board", label: "Board", icon: "board" as const },
  { path: "list", label: "List", icon: "list" as const },
  { path: "analytics", label: "Analytics", icon: "analytics" as const },
  { path: "overdue", label: "Overdue", icon: "overdue" as const },
  { path: "workload", label: "Workload", icon: "workload" as const },
  { path: "settings", label: "Settings", icon: "settings" as const },
];

function Icon({ name }: { name: IconName }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  if (name === "chevron") {
    return (
      <svg aria-hidden="true" {...common} className="size-4">
        <path d="m7 10 5 5 5-5" />
      </svg>
    );
  }
  if (name === "grid") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </svg>
    );
  }
  if (name === "board") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <rect x="4" y="4" width="6" height="16" rx="1" />
        <rect x="14" y="4" width="6" height="10" rx="1" />
      </svg>
    );
  }
  if (name === "analytics") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <rect x="3" y="3" width="6" height="12" rx="1" />
        <rect x="10" y="7" width="6" height="8" rx="1" />
        <rect x="17" y="5" width="6" height="10" rx="1" />
      </svg>
    );
  }
  if (name === "overdue") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 9 2 2 4-4" />
      </svg>
    );
  }
  if (name === "workload") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <rect x="5" y="8" width="5" height="12" rx="1" />
        <rect x="12" y="6" width="5" height="14" rx="1" />
        <rect x="19" y="10" width="5" height="10" rx="1" />
      </svg>
    );
  }
  if (name === "list") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <path d="M8 6h12M8 12h12M8 18h12" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth={3} />
      </svg>
    );
  }
  if (name === "settings") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
        <path d="m4.9 15.2-1.4 1.4 1.9 1.9 1.4-1.4M8.8 19.1v2h2.7v-2M15.2 19.1v2h2.7v-2M19.1 15.2l1.4 1.4-1.9 1.9-1.4-1.4M19.1 8.8l1.4-1.4-1.9-1.9-1.4 1.4M15.2 4.9v-2h-2.7v2M8.8 4.9v-2H6.1v2M4.9 8.8 3.5 7.4l1.9-1.9 1.4 1.4" />
      </svg>
    );
  }
  if (name === "tasks") {
    return (
      <svg aria-hidden="true" {...common} className="size-[18px]">
        <rect x="5" y="4" width="14" height="16" rx="2" />
        <path d="m8 9 1.5 1.5L12 8M8 14h8" />
      </svg>
    );
  }
  if (name === "menu") {
    return (
      <svg aria-hidden="true" {...common} className="size-5">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    );
  }
  if (name === "plus") {
    return (
      <svg aria-hidden="true" {...common} className="size-4">
        <path d="M12 5v14M5 12h14" />
      </svg>
    );
  }
  if (name === "search") {
    return (
      <svg aria-hidden="true" {...common} className="size-4">
        <circle cx="10.8" cy="10.8" r="6.3" />
        <path d="m16 16 4 4" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" {...common} className="size-5">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

const PAGE_LABELS: Record<string, string> = {
  overview: "Overview",
  projects: "Projects",
  "my-tasks": "My tasks",
  board: "Board",
  list: "List",
  analytics: "Analytics",
  overdue: "Overdue & upcoming",
  workload: "Workload",
  settings: "Settings",
  "ai-breakdown": "AI breakdown",
};

function getPageLabel(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "";
  if (PAGE_LABELS[last]) return PAGE_LABELS[last];
  return segments.includes("projects") && segments.length > 3 ? "Project" : "Overview";
}

function Sidebar({
  onClose,
  currentPath,
  workspacePath,
  workspaces,
}: {
  onClose?: () => void;
  currentPath: string;
  workspacePath: string;
  workspaces: WorkspaceSummary[];
}) {
  return (
    <aside
      className="group flex h-full w-60 shrink-0 flex-col border-r bg-surface md:w-[72px] lg:w-60"
      aria-label="Workspace navigation"
    >
      <div className="flex h-16 items-center justify-between border-b px-4">
        <WorkspaceSwitcher workspaces={workspaces} />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-muted-foreground hover:bg-surface-raised hover:text-foreground md:hidden"
            aria-label="Close navigation"
          >
            <Icon name="x" />
          </button>
        ) : null}
      </div>

      <nav className="flex-1 p-3" aria-label="Primary">
        <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground lg:block md:hidden">
          Workspace
        </p>
        {navigation.map((item) => {
          const href = `${workspacePath}/${item.path}`;
          const isActive = currentPath === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors md:justify-center md:px-0 lg:justify-start lg:px-3 ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-surface-raised hover:text-foreground"}`}
              aria-current={isActive ? "page" : undefined}
              title={item.label}
            >
              <Icon name={item.icon} />
              <span className="lg:inline md:hidden">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4 text-xs leading-5 text-muted-foreground lg:block md:hidden">
        More workspace tools will appear here as they become available.
      </div>
    </aside>
  );
}

export function AppShell({
  children,
  workspaces,
}: {
  children: React.ReactNode;
  workspaces: WorkspaceSummary[];
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const workspaceId = pathname.match(/^\/workspaces\/([^/]+)/)?.[1] ?? "demo";
  const workspacePath = `/workspaces/${workspaceId}`;

  useEffect(() => {
    if (!isSidebarOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsSidebarOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen]);

  return (
    <div className="flex min-h-screen flex-1 bg-background">
      <div className="hidden md:block">
        <Sidebar currentPath={pathname} workspacePath={workspacePath} workspaces={workspaces} />
      </div>
      {isSidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}
      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform md:hidden ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Workspace navigation"
      >
        <Sidebar
          onClose={() => setIsSidebarOpen(false)}
          currentPath={pathname}
          workspacePath={workspacePath}
          workspaces={workspaces}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-surface px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="rounded-md p-2 text-muted-foreground hover:bg-surface-raised hover:text-foreground md:hidden"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Icon name="menu" />
            </button>
            <div className="truncate text-sm text-muted-foreground">
              <span className="hidden sm:inline">
                {workspaces.find((workspace) => workspace.id === workspaceId)?.name ?? "Workspaces"}{" "}
                /{" "}
              </span>
              <span className="font-medium text-foreground">{getPageLabel(pathname)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled
              className="hidden items-center gap-2 rounded-lg border px-3 py-2 text-sm text-muted-foreground opacity-70 sm:flex"
              title="Search will be available with project data"
            >
              <Icon name="search" />
              Search
            </button>
            <button
              type="button"
              disabled
              className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground opacity-70"
              title="Create actions will be available with project data"
            >
              <Icon name="plus" />
              <span className="hidden sm:inline">New</span>
            </button>
            <Link
              href="/profile"
              className="flex size-9 items-center justify-center rounded-full bg-surface-raised text-sm font-semibold"
              aria-label="Open profile"
              title="Profile"
            >
              A
            </Link>
            <SignOutButton />
          </div>
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
