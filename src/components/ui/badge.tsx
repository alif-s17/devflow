import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "destructive" | "secondary" | "outline";

const variants: Record<BadgeVariant, string> = {
  default:
    "inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 text-xs text-primary-foreground",
  destructive:
    "inline-flex items-center rounded-full bg-destructive px-2.5 py-0.5 text-xs text-white",
  secondary:
    "inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground",
  outline:
    "inline-flex items-center rounded-full border border-input px-2.5 py-0.5 text-xs text-foreground",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: { className?: string; variant?: BadgeVariant } & HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn(variants[variant], className)} {...props} />;
}
