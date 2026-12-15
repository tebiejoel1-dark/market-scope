"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Home, Settings2 } from "lucide-react";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { cn } from "@/lib/utils";

export interface LiquidGlassTabBarProps {
  /** Libellés des trois onglets (Accueil, Analytique, Compte). */
  labels?: [string, string, string];
  /** Onglet sélectionné au montage (0-2). */
  defaultIndex?: number;
  /** Onglet actif contrôlé depuis le routeur. */
  activeIndex?: number;
  /** Appelé lors du clic sur un onglet. */
  onChange?: (index: number) => void;
  className?: string;
}

const TAB_ICONS = [Home, BarChart3, Settings2] as const;

export function LiquidGlassTabBar({
  labels = ["Accueil", "Analytique", "Compte"],
  defaultIndex = 0,
  activeIndex,
  onChange,
  className = "",
}: LiquidGlassTabBarProps) {
  const initialTab = Math.max(0, Math.min(2, activeIndex ?? defaultIndex));
  const [internalIndex, setInternalIndex] = useState(initialTab);
  const currentIndex =
    typeof activeIndex === "number" && activeIndex >= 0 && activeIndex <= 2
      ? activeIndex
      : internalIndex;

  const pillRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [lensRect, setLensRect] = useState<{ left: number; width: number } | null>(null);
  const { ref: spotRef, handlers: spotHandlers } = useGlassHover<HTMLDivElement>(true);

  const setContainerRef = useCallback((el: HTMLDivElement | null) => {
    pillRef.current = el;
    // Assign to the spotRef via Object.assign for read-only RefObject
    (spotRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [spotRef]);

  useEffect(() => {
    const syncLens = () => {
      const btn = buttonRefs.current[currentIndex];
      if (!btn) return;
      setLensRect({ left: btn.offsetLeft, width: btn.offsetWidth });
    };

    syncLens();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncLens) : null;
    if (ro && pillRef.current) ro.observe(pillRef.current);
    return () => ro?.disconnect();
  }, [currentIndex, labels]);

  const selectTab = (index: number) => {
    setInternalIndex(index);
    onChange?.(index);
  };

  return (
    <div
      ref={setContainerRef}
      role="navigation"
      aria-label="Navigation principale de l'espace"
      onMouseMove={spotHandlers.onMouseMove}
      onMouseEnter={spotHandlers.onMouseEnter}
      onMouseLeave={spotHandlers.onMouseLeave}
      className={cn(
        "glass-strong glass-spotlight relative inline-flex items-center p-1 rounded-full select-none max-w-full",
        className
      )}
    >
      {/* Lentille optique Liquid Glass animée par ressort */}
      {lensRect && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ x: lensRect.left, width: lensRect.width }}
          transition={{
            type: "spring",
            stiffness: 420,
            damping: 30,
            mass: 0.72,
          }}
          className="pointer-events-none absolute top-1 bottom-1 left-0 z-[2] rounded-full overflow-hidden"
          style={{
            background:
              "linear-gradient(165deg, rgb(var(--primary-rgb) / 0.22) 0%, color-mix(in srgb, var(--card) 58%, transparent) 52%, rgb(var(--accent-rgb) / 0.16) 100%)",
            backdropFilter: "blur(14px) saturate(1.45)",
            WebkitBackdropFilter: "blur(14px) saturate(1.45)",
            boxShadow:
              "inset 0 1.5px 1px rgba(255, 255, 255, 0.55), inset 0 -1px 1px rgb(var(--primary-rgb) / 0.35), inset 0 0 0 1px rgb(var(--primary-rgb) / 0.45), 0 6px 18px -6px rgb(var(--primary-rgb) / 0.35)",
          }}
        >
          {/* Reflet speculaire supérieur */}
          <span
            className="block h-[42%] w-full opacity-45"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, transparent 100%)",
            }}
          />
        </motion.div>
      )}

      {labels.map((label, idx) => {
        const Icon = TAB_ICONS[idx] ?? Home;
        const isOn = idx === currentIndex;
        return (
          <button
            key={`${label}-${idx}`}
            type="button"
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            onClick={() => selectTab(idx)}
            aria-label={label}
            aria-pressed={isOn}
            className={cn(
              "relative z-[3] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 h-9 rounded-full text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow whitespace-nowrap",
              isOn
                ? "text-dyvox-text"
                : "text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover/45"
            )}
          >
            <Icon
              className={cn(
                "w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200",
                isOn
                  ? "text-dyvox-yellow scale-110 drop-shadow-[0_0_6px_rgb(var(--primary-rgb)/0.55)]"
                  : "opacity-80"
              )}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default LiquidGlassTabBar;
