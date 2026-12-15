"use client";

import { BRAND_NAME, BRAND_SUBTITLE, BRAND_MARK_PATH } from "@/lib/config";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  className?: string;
}

export function BrandLogo({ size = "md", showSubtitle = true, className }: BrandLogoProps) {
  const imgSizes = {
    sm: "h-7 w-7",
    md: "h-9 w-9",
    lg: "h-12 w-12",
  };
  const titleSizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
  };

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div className="relative flex-shrink-0">
        <img
          src={BRAND_MARK_PATH}
          alt={BRAND_NAME}
          className={cn(imgSizes[size], "rounded-xl shadow-sm ring-1 ring-dyvox-border")}
        />
      </div>
      <div className="flex flex-col leading-none">
        <span className={cn("font-bold tracking-tight text-dyvox-text", titleSizes[size])}>
          {BRAND_NAME}
        </span>
        {showSubtitle && (
          <span className="mt-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-dyvox-yellow">
            {BRAND_SUBTITLE}
          </span>
        )}
      </div>
    </div>
  );
}
