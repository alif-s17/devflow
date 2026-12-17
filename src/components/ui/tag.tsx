"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface TagProps {
  label: string;
  size?: "sm" | "md" | "lg";
}

export function Tag({ label, size = "md" }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground",
        size === "md" && "text-sm",
        size === "lg" && "text-base",
      )}
    >
      {label}
    </span>
  );
}
