"use client";

import { BRAND_NAME, BRAND_MARK_PATH } from "@/lib/config";
import { cn } from "@/lib/utils";

interface WorkspaceLoaderProps {
  title?: string;
  subtitle?: string;
  fullScreen?: boolean;
  className?: string;
}

export function WorkspaceLoader({
  title = "Chargement de l'espace de veille",
  subtitle = "Synchronisation des données concurrentielles…",
  fullScreen = false,
  className,
}: WorkspaceLoaderProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden bg-dyvox-dark text-dyvox-text",
        fullScreen ? "min-h-[100dvh] w-full px-6" : "min-h-[420px] flex-1 w-full rounded-2xl border border-dyvox-border/70 px-6 py-16",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgb(var(--primary-rgb) / 0.09), transparent 55%)",
        }}
      />

      <div className="relative flex items-center justify-center mb-8">
        <div className="h-24 w-24 rounded-full border border-dyvox-border/80 flex items-center justify-center relative">
          <div
            className="absolute inset-0 rounded-full animate-radar-sweep"
            style={{
              background:
                "conic-gradient(from 0deg, rgb(var(--primary-rgb) / 0.55) 0deg, rgb(var(--primary-rgb) / 0) 80deg, transparent 360deg)",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
            }}
          />
          <div className="h-16 w-16 rounded-full border border-dashed border-dyvox-yellow/35 flex items-center justify-center">
            <img
              src={BRAND_MARK_PATH}
              alt={BRAND_NAME}
              className="h-11 w-11 rounded-xl shadow-dyvox-glow"
            />
          </div>
        </div>
      </div>

      <div className="relative z-10 text-center max-w-sm space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-dyvox-border bg-dyvox-panel/90 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-dyvox-brand animate-pulse" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-dyvox-muted">
            {BRAND_NAME.toUpperCase()}
          </span>
        </div>
        <h2 className="text-base font-semibold tracking-tight text-dyvox-text pt-1">
          {title}
        </h2>
        <p className="font-mono text-xs text-dyvox-muted">
          {subtitle}
        </p>
      </div>

      <div className="relative z-10 mt-6 h-1 w-56 overflow-hidden rounded-full bg-dyvox-border">
        <div
          className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-dyvox-brand to-transparent"
          style={{ animation: "loaderSlide 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
        />
      </div>

      <style>{`
        @keyframes loaderSlide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(260%); }
        }
      `}</style>
    </div>
  );
}

interface DashboardSkeletonProps {
  label?: string;
  cards?: number;
  withCharts?: boolean;
}

export function DashboardSkeleton({
  label = "Chargement des données en cours…",
  cards = 4,
  withCharts = false,
}: DashboardSkeletonProps) {
  return (
    <div className="space-y-6 animate-fade-in" role="status" aria-live="polite">
      <div className="glass flex items-center justify-between rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#09090B] ring-1 ring-dyvox-yellow/30">
            <img src={BRAND_MARK_PATH} alt={BRAND_NAME} className="h-5 w-5 rounded" />
          </div>
          <div>
            <p className="text-xs font-semibold text-dyvox-text">{label}</p>
            <p className="font-mono text-[10px] text-dyvox-muted">Synchronisation de votre espace de veille</p>
          </div>
        </div>
        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-dyvox-border">
          <div
            className="h-full w-1/2 rounded-full bg-dyvox-brand"
            style={{ animation: "loaderSlide 1.2s ease-in-out infinite" }}
          />
        </div>
      </div>

      <div className={cn("grid gap-4 sm:grid-cols-2", cards === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="glass rounded-2xl p-5 space-y-3 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-dyvox-border/70" />
              <div className="h-8 w-8 rounded-lg bg-dyvox-border/60" />
            </div>
            <div className="h-8 w-16 rounded-md bg-dyvox-border/80" />
            <div className="h-1.5 w-full rounded-full bg-dyvox-border/50" />
          </div>
        ))}
      </div>

      {withCharts && (
        <div className="grid gap-6 lg:grid-cols-2">
          {[0, 1].map((idx) => (
            <div key={idx} className="glass rounded-2xl p-6 space-y-4 animate-pulse">
              <div className="h-4 w-44 rounded bg-dyvox-border/80" />
              <div className="h-3 w-64 rounded bg-dyvox-border/50" />
              <div className="h-36 w-full rounded-xl bg-dyvox-border/35" />
            </div>
          ))}
        </div>
      )}

      <div className="glass rounded-2xl overflow-hidden animate-pulse">
        <div className="px-6 py-4 border-b border-dyvox-border flex items-center justify-between">
          <div className="h-4 w-48 rounded bg-dyvox-border/80" />
          <div className="h-3 w-20 rounded bg-dyvox-border/60" />
        </div>
        <div className="divide-y divide-dyvox-border">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-dyvox-border/70" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-36 rounded bg-dyvox-border/80" />
                  <div className="h-2.5 w-24 rounded bg-dyvox-border/50" />
                </div>
              </div>
              <div className="h-6 w-20 rounded-full bg-dyvox-border/60" />
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes loaderSlide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(260%); }
        }
      `}</style>
    </div>
  );
}
