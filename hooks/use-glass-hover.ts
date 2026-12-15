"use client";

import { useCallback, useEffect, useRef } from "react";

export function useGlassHover<T extends HTMLElement = HTMLDivElement>(enabled = true) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number>(0);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const canHoverRef = useRef<boolean>(false);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      canHoverRef.current = false;
      return;
    }

    const hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateCapability = () => {
      canHoverRef.current = hoverMq.matches && !reduceMq.matches;
      if (!canHoverRef.current && ref.current) {
        ref.current.style.setProperty("--glow-opacity", "0");
      }
    };

    updateCapability();
    hoverMq.addEventListener("change", updateCapability);
    reduceMq.addEventListener("change", updateCapability);

    return () => {
      hoverMq.removeEventListener("change", updateCapability);
      reduceMq.removeEventListener("change", updateCapability);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [enabled]);

  const flushPosition = useCallback(() => {
    rafRef.current = 0;
    const el = ref.current;
    if (!el || !canHoverRef.current) return;

    const rect = el.getBoundingClientRect();
    const x = coordsRef.current.x - rect.left;
    const y = coordsRef.current.y - rect.top;

    el.style.setProperty("--mx", `${x.toFixed(1)}px`);
    el.style.setProperty("--my", `${y.toFixed(1)}px`);
    el.style.setProperty("--glow-opacity", "1");
  }, []);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<T>) => {
      if (!canHoverRef.current) return;
      coordsRef.current.x = e.clientX;
      coordsRef.current.y = e.clientY;
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(flushPosition);
      }
    },
    [flushPosition]
  );

  const onMouseEnter = useCallback(
    (e: React.MouseEvent<T>) => {
      if (!canHoverRef.current) return;
      coordsRef.current.x = e.clientX;
      coordsRef.current.y = e.clientY;
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(flushPosition);
      }
    },
    [flushPosition]
  );

  const onMouseLeave = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (ref.current) {
      ref.current.style.setProperty("--glow-opacity", "0");
    }
  }, []);

  return {
    ref,
    handlers: {
      onMouseMove,
      onMouseEnter,
      onMouseLeave,
    },
  };
}
