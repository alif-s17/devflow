"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="dialog-title"
      aria-describedby={description ? "dialog-description" : undefined}
      onCancel={() => onOpenChange(false)}
      onClose={() => onOpenChange(false)}
      className="w-[calc(100%-2rem)] max-w-lg rounded-2xl border bg-surface p-0 text-foreground shadow-floating backdrop:bg-foreground/30 backdrop:backdrop-blur-sm"
    >
      <div className="border-b p-6">
        <h2 id="dialog-title" className="text-xl font-semibold tracking-tight">
          {title}
        </h2>
        {description ? (
          <p id="dialog-description" className="mt-2 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div className={cn("p-6")}>{children}</div>
    </dialog>
  );
}
