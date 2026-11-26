"use client";

import Link from "next/link";
import { useState } from "react";

type IconName = "chevron" | "grid" | "menu" | "plus" | "search" | "x";

const navigation = [
  { href: "/workspaces/demo/overview", label: "Overview", icon: "grid" as const },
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

function Sidebar({ onClose }: { onClose?: () => void }) {
  return (
    <aside
      className="flex h-full w-60 shrink-0 flex-col border-r bg-surface"
      aria-label="Workspace navigation"
    >
      <div className="flex h-16 items-center justify-between border-b px-4">
        <button
          type="button"
          className="group flex min-w-0 items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-raised"
          aria-label="Workspace switcher placeholder"
          title="Workspace switcher coming in U4"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
            D
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">Demo workspace</span>
            <span className="block truncate text-xs text-muted-foreground">
              Workspace placeholder
            </span>
          </span>
          <Icon name="chevron" />
        </button>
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
        <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Workspace
        </p>
        {navigation.map((item) => {
          const isActive = true;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-surface-raised hover:text-foreground"}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4 text-xs leading-5 text-muted-foreground">
        More workspace tools will appear here as they become available.
      </div>
    </aside>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-1 bg-background">
      <div className="hidden md:block">
        <Sidebar />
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
      >
        <Sidebar onClose={() => setIsSidebarOpen(false)} />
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
              <span className="hidden sm:inline">Demo workspace / </span>
              <span className="font-medium text-foreground">Overview</span>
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
            <button
              type="button"
              className="flex size-9 items-center justify-center rounded-full bg-surface-raised text-sm font-semibold"
              aria-label="Open profile menu"
              title="Profile menu placeholder"
            >
              A
            </button>
          </div>
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
