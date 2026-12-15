"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface PWAInstallState {
  canInstall: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  promptAvailable: boolean;
  iosInstructionsShown: boolean;
  install: () => Promise<void>;
}

export function usePWAInstall(): PWAInstallState {
  const [state, setState] = useState<PWAInstallState>({
    canInstall: false,
    isInstalled: false,
    isIOS: false,
    promptAvailable: false,
    iosInstructionsShown: false,
    install: async () => {},
  });

  const deferredPromptRef = useRef<any>(null);
  const installedRef = useRef<boolean>(false);

  const isIOS =
    typeof window !== "undefined" &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as any).MSStream;

  const isStandalone =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true);

  const isAlreadyInstalled = () => {
    try {
      return (
        isStandalone ||
        localStorage.getItem("marketscope-pwa-installed") === "true" ||
        installedRef.current
      );
    } catch {
      return isStandalone;
    }
  };

  const handleBeforeInstallPrompt = useCallback((e: Event) => {
    e.preventDefault();
    deferredPromptRef.current = e;
    setState((prev) => ({ ...prev, promptAvailable: true, canInstall: true }));
  }, []);

  const handleAppInstalled = useCallback(() => {
    installedRef.current = true;
    try {
      localStorage.setItem("marketscope-pwa-installed", "true");
    } catch {
      // ignore
    }
    deferredPromptRef.current = null;
    setState((prev) => ({
      ...prev,
      isInstalled: true,
      canInstall: false,
      promptAvailable: false,
    }));
  }, []);

  const doInstall = useCallback(async () => {
    if (isIOS) {
      // iOS: guide utilisateur vers "Partager > Sur l'écran d'accueil"
      setState((prev) => ({ ...prev, iosInstructionsShown: true }));
      return;
    }

    if (deferredPromptRef.current) {
      try {
        await deferredPromptRef.current.prompt();
        const choiceResult = await deferredPromptRef.current.userChoice;
        if (choiceResult.outcome === "accepted") {
          installedRef.current = true;
          try {
            localStorage.setItem("marketscope-pwa-installed", "true");
          } catch {
            // ignore
          }
        }
        deferredPromptRef.current = null;
        setState((prev) => ({
          ...prev,
          canInstall: false,
          promptAvailable: false,
          isInstalled: choiceResult.outcome === "accepted",
        }));
      } catch {
        // install failed silently
      }
      return;
    }

    // Fallback non-iOS
    setState((prev) => ({ ...prev, canInstall: false }));
  }, [isIOS]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const alreadyInstalled = isAlreadyInstalled();
    setState((prev) => ({
      ...prev,
      isInstalled: alreadyInstalled,
      canInstall: alreadyInstalled ? false : true,
      isIOS,
    }));

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [isIOS, handleBeforeInstallPrompt, handleAppInstalled, isAlreadyInstalled]);

  return {
    ...state,
    install: doInstall,
  };
}
