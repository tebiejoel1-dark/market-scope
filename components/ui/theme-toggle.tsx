"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ showLabel = false, className }: { showLabel?: boolean; className?: string }) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = !mounted || theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "group relative inline-flex items-center gap-2 rounded-xl border border-dyvox-border bg-dyvox-panel px-2.5 py-2 text-xs font-medium text-dyvox-text hover:border-dyvox-yellow/50 hover:bg-dyvox-panelHover active:scale-[0.97] transition-all duration-200",
        className
      )}
      title={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
      aria-label={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
      aria-pressed={!isDark}
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        {isDark ? (
          <Sun className="h-4 w-4 text-dyvox-yellow transition-transform duration-300 group-hover:rotate-45" />
        ) : (
          <Moon className="h-4 w-4 text-dyvox-text transition-transform duration-300 group-hover:-rotate-12" />
        )}
      </span>
      {showLabel && (
        <span className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted group-hover:text-dyvox-text">
          {isDark ? "Clair" : "Sombre"}
        </span>
      )}
    </button>
  );
}
