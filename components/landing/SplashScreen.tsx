"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND_NAME } from "@/lib/config";
import styles from "./landing.module.css";

export function SplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("marketscope-splash-seen")) return;
    } catch { /* Stockage privé */ }
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      try { sessionStorage.setItem("marketscope-splash-seen", "1"); } catch { /* Stockage privé */ }
    }, 1420);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return createPortal(
    <div className={styles.splash} aria-hidden>
      <div>
        <svg width="86" height="86" viewBox="0 0 48 48" fill="none">
          <defs>
            <linearGradient id="splash-mark" x1="18" y1="6" x2="30" y2="43" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C8B9FF" /><stop offset=".5" stopColor="#9876FF" /><stop offset="1" stopColor="#7552EA" />
            </linearGradient>
          </defs>
          <path pathLength="1" d="M4 34 15 12l9 18 9-18 11 22" stroke="url(#splash-mark)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="10" r="3.4" fill="#A188FF" />
        </svg>
        <span>{BRAND_NAME}</span>
      </div>
    </div>, document.body
  );
}
