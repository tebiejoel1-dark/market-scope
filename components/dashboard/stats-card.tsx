"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { cn } from "@/lib/utils";

export interface StatsCardProps {
  title: string;
  value: number | string;
  change: number | string;
  changeLabel?: string;
  icon: LucideIcon;
  gradient?: string;
  barColor?: string;
  barPct?: number;
}

export function StatsCard({
  title,
  value,
  change,
  changeLabel = "",
  icon: Icon,
  gradient = "from-dyvox-yellow/15 via-transparent to-transparent",
  barColor = "#FACC15",
  barPct = 0,
}: StatsCardProps) {
  const { ref, handlers } = useGlassHover<HTMLDivElement>(true);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handlers.onMouseMove}
      onMouseEnter={handlers.onMouseEnter}
      onMouseLeave={handlers.onMouseLeave}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className="glass glass-spotlight p-6 rounded-2xl relative overflow-hidden group"
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80 transition-opacity duration-300 group-hover:opacity-100",
          gradient
        )}
      />
      <div className="relative z-[3] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">
            {title}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-dyvox-text tabular-nums">
            {value}
          </h2>
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="tabular-nums">{change}%</span>
            {changeLabel && (
              <span className="text-dyvox-muted font-normal ml-0.5 truncate">
                {changeLabel}
              </span>
            )}
          </p>
        </div>

        <div className="w-10 h-10 rounded-xl border border-dyvox-border/80 bg-dyvox-panel/80 flex items-center justify-center text-dyvox-yellow shadow-sm flex-shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="relative z-[3] mt-4 h-1.5 w-full rounded-full bg-dyvox-border/80 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${Math.min(100, Math.max(0, barPct))}%`,
            backgroundColor: barColor,
          }}
        />
      </div>
    </motion.div>
  );
}
