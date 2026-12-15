"use client";

import { useGlassHover } from "@/hooks/use-glass-hover";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  variant?: "default" | "destructive" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg";
}

export function Button({
  className,
  variant = "default",
  size = "default",
  icon,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  ...props
}: ButtonProps) {
  const { ref, handlers } = useGlassHover<HTMLButtonElement>(variant !== "link");

  const variants = {
    default:
      "bg-dyvox-brand text-dyvox-ink font-semibold hover:bg-[#EAB308] shadow-sm active:scale-[0.98]",
    destructive:
      "bg-red-600 text-white hover:bg-red-700 active:scale-[0.98]",
    outline:
      "glass border border-dyvox-border text-dyvox-text hover:border-dyvox-yellow/40 active:scale-[0.98]",
    ghost:
      "text-dyvox-text hover:bg-dyvox-panelHover active:scale-[0.98]",
    link:
      "text-dyvox-yellow underline-offset-4 hover:underline",
  };
  const sizes = {
    default: "h-10 px-4 py-2 text-sm",
    sm: "h-9 px-3 text-xs",
    lg: "h-11 px-7 text-sm",
  };

  return (
    <button
      ref={ref}
      onMouseMove={(e) => {
        handlers.onMouseMove(e);
        onMouseMove?.(e);
      }}
      onMouseEnter={(e) => {
        handlers.onMouseEnter(e);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        handlers.onMouseLeave();
        onMouseLeave?.(e);
      }}
      className={cn(
        variant !== "link" && "glass-spotlight",
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {icon && <span className="relative z-[3] flex-shrink-0">{icon}</span>}
      <span className="relative z-[3] inline-flex items-center gap-2">{props.children}</span>
    </button>
  );
}
