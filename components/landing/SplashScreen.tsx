"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BRAND_MARK_PATH, BRAND_NAME } from "@/lib/config";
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
    }, 1150);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return createPortal(
    <div className={styles.splash} aria-hidden>
      <div>
        <img src={BRAND_MARK_PATH} width={74} height={74} alt="" />
        <span>{BRAND_NAME}</span>
      </div>
    </div>, document.body
  );
}
