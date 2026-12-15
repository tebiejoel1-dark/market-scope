import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-dyvox-brand text-dyvox-ink border-transparent",
    secondary: "bg-dyvox-panel text-dyvox-text border border-dyvox-border",
    destructive: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
    outline: "border border-dyvox-border bg-transparent text-dyvox-text",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
