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

const INSTALLED_STORAGE_KEY = "marketscope-pwa-installed";

function checkStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    Boolean(window.matchMedia?.("(display-mode: standalone)")?.matches) ||
    Boolean((window.navigator as { standalone?: boolean }).standalone === true)
  );
}

function checkIOSDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as { MSStream?: unknown }).MSStream
  );
}

export function usePWAInstall(): PWAInstallState {
  const [state, setState] = useState<Omit<PWAInstallState, "install">>({
    canInstall: false,
    isInstalled: false,
    isIOS: false,
    promptAvailable: false,
    iosInstructionsShown: false,
  });

  const deferredPromptRef = useRef<any>(null);

  const handleBeforeInstallPrompt = useCallback((e: Event) => {
    e.preventDefault();
    deferredPromptRef.current = e;
    try {
      localStorage.removeItem(INSTALLED_STORAGE_KEY);
    } catch {
      // ignore storage failures
    }
    const standalone = checkStandaloneMode();
    setState((prev) => ({
      ...prev,
      isInstalled: standalone,
      promptAvailable: true,
      canInstall: !standalone,
    }));
  }, []);

  const handleAppInstalled = useCallback(() => {
    deferredPromptRef.current = null;
    try {
      localStorage.setItem(INSTALLED_STORAGE_KEY, "true");
    } catch {
      // ignore storage failures
    }
    setState((prev) => ({
      ...prev,
      isInstalled: true,
      canInstall: false,
      promptAvailable: false,
      iosInstructionsShown: false,
    }));
  }, []);

  const doInstall = useCallback(async () => {
    if (checkIOSDevice()) {
      setState((prev) => ({ ...prev, iosInstructionsShown: true }));
      return;
    }

    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) {
      setState((prev) => ({ ...prev, canInstall: false }));
      return;
    }

    try {
      await promptEvent.prompt();
      const choiceResult = await promptEvent.userChoice;
      const accepted = choiceResult?.outcome === "accepted";
      if (accepted) {
        try {
          localStorage.setItem(INSTALLED_STORAGE_KEY, "true");
        } catch {
          // ignore storage failures
        }
      }
      deferredPromptRef.current = null;
      setState((prev) => ({
        ...prev,
        canInstall: false,
        promptAvailable: false,
        isInstalled: accepted,
      }));
    } catch {
      // Ignorer silencieusement si l'utilisateur ferme l'invite système
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ios = checkIOSDevice();
    const standalone = checkStandaloneMode();
    let storedInstalled = false;
    try {
      storedInstalled = localStorage.getItem(INSTALLED_STORAGE_KEY) === "true";
    } catch {
      storedInstalled = false;
    }

    const installed = standalone || storedInstalled;

    setState((prev) => ({
      ...prev,
      isIOS: ios,
      isInstalled: installed,
      // Sur iOS hors mode standalone, on affiche le guide d'ajout à l'écran d'accueil ;
      // sur Android/Chrome Desktop, on attend beforeinstallprompt (ou s'il a déjà été reçu)
      canInstall: installed ? false : ios || Boolean(deferredPromptRef.current),
    }));

    const mediaQuery = window.matchMedia?.("(display-mode: standalone)");
    const onDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        handleAppInstalled();
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    mediaQuery?.addEventListener?.("change", onDisplayModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      mediaQuery?.removeEventListener?.("change", onDisplayModeChange);
    };
  }, [handleBeforeInstallPrompt, handleAppInstalled]);

  return {
    ...state,
    install: doInstall,
  };
}
