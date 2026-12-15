"use client";

import * as React from "react";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  strong?: boolean;
  spotlight?: boolean;
}

export function Card({
  className,
  strong = false,
  spotlight = true,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  ...props
}: CardProps) {
  const { ref, handlers } = useGlassHover<HTMLDivElement>(spotlight);

  return (
    <div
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
        strong ? "glass-strong" : "glass-card",
        spotlight && "glass-spotlight",
        "rounded-2xl text-dyvox-text [&>*]:relative [&>*]:z-[3]",
        className
      )}
      {...props}
    />
  );
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export function CardContent({ className, ...props }: CardContentProps) {
  return <div className={cn("relative z-[3] p-6 pt-4", className)} {...props} />;
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export function CardHeader({ className, ...props }: CardHeaderProps) {
  return (
    <div className={cn("relative z-[3] flex flex-col space-y-1.5 p-6 pb-2", className)} {...props} />
  );
}

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export function CardTitle({ className, ...props }: CardTitleProps) {
  return (
    <h3
      className={cn(
        "text-lg font-semibold leading-snug tracking-tight text-dyvox-text",
        className
      )}
      {...props}
    />
  );
}

export interface CardDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement> {}

export function CardDescription({ className, ...props }: CardDescriptionProps) {
  return (
    <p
      className={cn("text-sm text-dyvox-muted leading-relaxed", className)}
      {...props}
    />
  );
}
