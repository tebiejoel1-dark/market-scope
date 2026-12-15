"use client";

import { BRAND_NAME, BRAND_SUBTITLE, BRAND_MARK_PATH } from "@/lib/config";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  compactMobile?: boolean;
  className?: string;
}

export function BrandLogo({
  size = "md",
  showSubtitle = true,
  compactMobile = false,
  className,
}: BrandLogoProps) {
  const imgSizes = {
    sm: "h-7 w-7",
    md: "h-9 w-9",
    lg: "h-12 w-12",
  };
  const titleSizes = {
    sm: "text-sm sm:text-[15px]",
    md: "text-base",
    lg: "text-xl",
  };

  return (
    <div className={cn("inline-flex items-center gap-2 sm:gap-2.5 select-none shrink-0", className)}>
      <div className="relative flex-shrink-0">
        <img
          src={BRAND_MARK_PATH}
          alt={BRAND_NAME}
          className={cn(imgSizes[size], "rounded-xl shadow-sm ring-1 ring-dyvox-border")}
        />
      </div>
      <div className="flex flex-col leading-none min-w-0">
        <span className={cn("font-bold tracking-tight text-dyvox-text whitespace-nowrap", titleSizes[size])}>
          {BRAND_NAME}
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-0.5 font-mono text-[9px] sm:text-[9.5px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-dyvox-yellow whitespace-nowrap",
              compactMobile && "hidden min-[380px]:block"
            )}
          >
            {BRAND_SUBTITLE}
          </span>
        )}
      </div>
    </div>
  );
}
