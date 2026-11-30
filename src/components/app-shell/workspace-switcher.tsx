"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { WorkspaceSummary } from "@/modules/workspaces/workspace-service";

function getWorkspaceInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "W";
}

export function WorkspaceSwitcher({ workspaces }: { workspaces: WorkspaceSummary[] }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeWorkspaceId = pathname.match(/^\/workspaces\/([^/]+)/)?.[1];
  const activeWorkspace = workspaces.find((workspace) => workspace.id === activeWorkspaceId);
  const label = activeWorkspace?.name ?? "Your workspaces";

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        className="group flex min-w-0 max-w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-raised"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`Switch workspace. Current workspace: ${label}`}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
          {getWorkspaceInitial(label)}
        </span>
        <span className="min-w-0 flex-1 lg:block md:hidden">
          <span className="block truncate text-sm font-semibold">{label}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {activeWorkspace ? "Workspace" : "Select a workspace"}
          </span>
        </span>
        <svg
          aria-hidden="true"
          className={`size-4 shrink-0 transition-transform lg:block md:hidden ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <path d="m7 10 5 5 5-5" />
        </svg>
      </button>

      {isOpen ? (
        <div
          className="absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border bg-surface p-2 shadow-floating md:left-1/2 md:-translate-x-1/2 lg:left-0 lg:translate-x-0"
          role="menu"
          aria-label="Workspaces"
        >
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Workspaces
          </p>
          {workspaces.length > 0 ? (
            workspaces.map((workspace) => {
              const isActive = workspace.id === activeWorkspaceId;
              return (
                <Link
                  key={workspace.id}
                  href={`/workspaces/${workspace.id}/overview`}
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-foreground hover:bg-surface-raised"}`}
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
                    {getWorkspaceInitial(workspace.name)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{workspace.name}</span>
                  {isActive ? <span aria-hidden="true">✓</span> : null}
                </Link>
              );
            })
          ) : (
            <p className="px-3 py-2 text-sm text-muted-foreground">No workspaces yet.</p>
          )}
          <div className="my-2 border-t" />
          <Link
            href="/workspaces/new"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block rounded-lg px-3 py-2.5 text-sm font-medium text-primary hover:bg-primary/10"
          >
            + Create workspace
          </Link>
        </div>
      ) : null}
    </div>
  );
}
