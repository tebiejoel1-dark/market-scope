import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3.5 py-2 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60 focus-visible:border-dyvox-yellow transition-all disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
