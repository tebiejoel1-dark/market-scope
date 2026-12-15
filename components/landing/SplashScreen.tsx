"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { BRAND_NAME, BRAND_SUBTITLE, BRAND_MARK_PATH } from "@/lib/config";
import { useLanguage, t, type Language } from "@/lib/language-provider";

interface SplashScreenProps {
  language: Language;
  onComplete: () => void;
}

const BOOT_PHASES = [
  { pct: 35, labelKey: "splash_boot_1" },
  { pct: 72, labelKey: "splash_boot_2" },
  { pct: 100, labelKey: "splash_boot_3" },
];

export function SplashScreen({ language, onComplete }: SplashScreenProps) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem("marketscope-splash-seen", "1");
    } catch {
      // ignore storage failure
    }
    setExiting(true);
    setTimeout(onComplete, 260);
  };

  useEffect(() => {
    import("@/components/landing/MarketScope3DExperience").catch(() => {});

    let seenBefore = false;
    try {
      seenBefore = sessionStorage.getItem("marketscope-splash-seen") === "1";
    } catch {
      seenBefore = false;
    }

    if (seenBefore) {
      setPhaseIndex(2);
      const fast = setTimeout(() => finish(), 220);
      return () => clearTimeout(fast);
    }

    const t1 = setTimeout(() => setPhaseIndex(1), 220);
    const t2 = setTimeout(() => setPhaseIndex(2), 480);
    const t3 = setTimeout(() => finish(), 760);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const phase = BOOT_PHASES[phaseIndex];

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-dyvox-darker text-dyvox-text transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        exiting ? "opacity-0 scale-[1.02] pointer-events-none" : "opacity-100 scale-100"
      }`}
      aria-label={`Écran de démarrage ${BRAND_NAME}`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 44%, rgb(var(--primary-rgb) / 0.14), transparent 55%)",
        }}
      />

      <div className="pointer-events-none absolute inset-6 md:inset-10 border border-dyvox-border/40 rounded-3xl" />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="relative mb-7 flex items-center justify-center">
          <div className="absolute h-28 w-28 rounded-full border border-dyvox-yellow/25 animate-spin-slow" />
          <div
            className="absolute h-24 w-24 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, rgb(var(--primary-rgb) / 0.75) 0deg, transparent 120deg)",
              animation: "radarSweep 1.2s linear infinite",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
            }}
          />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-[#19172e] shadow-dyvox-glow ring-1 ring-dyvox-yellow/40">
            <img
              src={BRAND_MARK_PATH}
              alt={BRAND_NAME}
              className="h-14 w-14 rounded-xl"
            />
          </div>
        </div>

        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-dyvox-yellow mb-1.5">
          {BRAND_SUBTITLE}
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-dyvox-text">
          {BRAND_NAME}
        </h1>
        <p className="mt-2 text-sm text-dyvox-muted max-w-xs">
          Plateforme d&apos;intelligence concurrentielle et de veille stratégique
        </p>

        <div className="mt-7 w-64 sm:w-72 space-y-2">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-dyvox-muted truncate pr-2">
              {t(language, phase.labelKey).replace(/{brand}/g, BRAND_NAME)}
            </span>
            <span className="font-bold text-dyvox-yellow tabular-nums">{phase.pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-dyvox-border">
            <div
              className="h-full w-full origin-left rounded-full bg-dyvox-brand transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `scaleX(${phase.pct / 100})` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={finish}
          className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-dyvox-border bg-dyvox-panel/80 px-3.5 py-1.5 font-mono text-[11px] text-dyvox-muted hover:text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
        >
          {t(language, "splash_access")}
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
