import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function FormField({
  id,
  label,
  description,
  error,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  description?: string;
  error?: string;
}) {
  const messageId = `${id}-message`;

  return (
    <div className={cn("space-y-2", className)}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={description || error ? messageId : undefined}
        aria-invalid={error ? true : undefined}
        className="min-h-10 w-full rounded-lg border bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
        {...props}
      />
      {error || description ? (
        <p
          id={messageId}
          className={cn("text-xs", error ? "text-danger" : "text-muted-foreground")}
        >
          {error ?? description}
        </p>
      ) : null}
    </div>
  );
}
