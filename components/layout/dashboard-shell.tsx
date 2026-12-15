"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar, Header } from "@/components/layout/sidebar";
import { LiquidGlassTabBar } from "@/components/ui/liquid-glass-tab-bar";
import { GlobalSearchModal } from "@/components/dashboard/global-search-modal";
import { UsageGuideModal } from "@/components/dashboard/onboarding-guide";
import {
  PRIVACY_ACCEPTED_EVENT,
  PRIVACY_CONSENT_VERSION,
  readStoredPrivacyConsent,
} from "@/components/legal/first-visit-gate";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { usePWAInstall } from "@/hooks/use-pwa-install";
import { useLanguage, t } from "@/lib/language-provider";
import { Download } from "lucide-react";

const TAB_ROUTES = [
  "/dashboard",
  "/dashboard/analyses",
  "/dashboard/settings",
] as const;

const ONBOARDING_FALLBACK_KEY = "marketscope_onboarding_done_fallback";

function readStorageFlag(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorageFlag(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage unavailability
  }
}

function removeStorageFlag(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage unavailability
  }
}

function resolveActiveTab(pathname: string): number {
  if (
    pathname.startsWith("/dashboard/settings") ||
    pathname.startsWith("/dashboard/company")
  ) {
    return 2;
  }
  if (
    pathname.startsWith("/dashboard/analyses") ||
    pathname.startsWith("/dashboard/comparison") ||
    pathname.startsWith("/dashboard/changes") ||
    pathname.startsWith("/dashboard/offers") ||
    pathname.startsWith("/dashboard/reports") ||
    pathname.startsWith("/dashboard/competitors") ||
    pathname.startsWith("/dashboard/sources") ||
    pathname.startsWith("/dashboard/alerts") ||
    pathname.startsWith("/dashboard/assistant")
  ) {
    return 1;
  }
  return 0;
}

export function DashboardShell({
  children,
  workspaceName,
}: {
  children: React.ReactNode;
  workspaceName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = resolveActiveTab(pathname);
  const [searchOpen, setSearchOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [autoOnboardingOpen, setAutoOnboardingOpen] = useState(false);
  const userIdentityRef = useRef<{ id: string; email: string | null } | null>(null);
  const { canInstall, install, isInstalled, isIOS, iosInstructionsShown } = usePWAInstall();
  const { language } = useLanguage();

  const persistOnboardingDone = useCallback(
    async (userId?: string, email?: string | null) => {
      if (userId) {
        writeStorageFlag(`marketscope_onboarding_done_${userId}`, "1");
      }
      if (email) {
        const lower = email.toLowerCase();
        writeStorageFlag(`marketscope_onboarding_done_${lower}`, "1");
        removeStorageFlag(`marketscope_onboarding_pending_${lower}`);
        if (readStorageFlag("marketscope_onboarding_pending_latest") === lower) {
          removeStorageFlag("marketscope_onboarding_pending_latest");
        }
      }
      if (!userId && !email) {
        writeStorageFlag(ONBOARDING_FALLBACK_KEY, "1");
      }

      try {
        const supabase = createBrowserSupabaseClient();
        await supabase.auth.updateUser({
          data: {
            onboarding_done: true,
            onboarding_done_at: new Date().toISOString(),
          },
        });
      } catch {
        // Fallback local déjà sauvegardé
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    let checkScheduled = false;

    const evaluatePostSignupOnboarding = async () => {
      if (cancelled || checkScheduled) return;
      if (!readStoredPrivacyConsent()) return;

      checkScheduled = true;
      try {
        const supabase = createBrowserSupabaseClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || cancelled) return;

        const email = user.email ? user.email.toLowerCase() : null;
        userIdentityRef.current = { id: user.id, email };

        const meta = (user.user_metadata || {}) as Record<string, unknown>;

        // Synchroniser la validation confidentialité côté métadonnées compte si absente
        if (
          readStoredPrivacyConsent() &&
          (meta.privacy_consent_accepted !== true ||
            meta.privacy_consent_version !== PRIVACY_CONSENT_VERSION)
        ) {
          void supabase.auth.updateUser({
            data: {
              privacy_consent_accepted: true,
              privacy_consent_version: PRIVACY_CONSENT_VERSION,
              privacy_consent_at: new Date().toISOString(),
            },
          });
        }

        const doneUserKey = `marketscope_onboarding_done_${user.id}`;
        const doneEmailKey = email ? `marketscope_onboarding_done_${email}` : null;
        const pendingEmailKey = email ? `marketscope_onboarding_pending_${email}` : null;

        const alreadyDone =
          meta.onboarding_done === true ||
          readStorageFlag(doneUserKey) === "1" ||
          (doneEmailKey ? readStorageFlag(doneEmailKey) === "1" : false) ||
          (!user.id && !email && readStorageFlag(ONBOARDING_FALLBACK_KEY) === "1");

        if (alreadyDone) {
          writeStorageFlag(doneUserKey, "1");
          if (doneEmailKey) writeStorageFlag(doneEmailKey, "1");
          if (pendingEmailKey) removeStorageFlag(pendingEmailKey);
          return;
        }

        const hasSignupPending =
          (pendingEmailKey ? readStorageFlag(pendingEmailKey) === "1" : false) ||
          (email !== null && readStorageFlag("marketscope_onboarding_pending_latest") === email);

        const createdAtMs = user.created_at ? Date.parse(user.created_at) : NaN;
        const isFreshAccount =
          !Number.isNaN(createdAtMs) && Date.now() - createdAtMs < 24 * 60 * 60 * 1000;

        // Déclencher uniquement pour un nouvel utilisateur après création du compte, 1 seule fois
        if ((hasSignupPending || isFreshAccount) && !cancelled) {
          setAutoOnboardingOpen(true);
          // Enregistrer immédiatement comme vu pour garantir qu'il n'apparaisse qu'une seule fois
          void persistOnboardingDone(user.id, email);
        }
      } catch {
        // Ignorer si session indisponible
      }
    };

    void evaluatePostSignupOnboarding();

    const onConsentAccepted = () => {
      checkScheduled = false;
      void evaluatePostSignupOnboarding();
    };
    window.addEventListener(PRIVACY_ACCEPTED_EVENT, onConsentAccepted);

    return () => {
      cancelled = true;
      window.removeEventListener(PRIVACY_ACCEPTED_EVENT, onConsentAccepted);
    };
  }, [persistOnboardingDone]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleTabChange = (index: number) => {
    const target = TAB_ROUTES[index];
    if (target && target !== pathname) {
      router.push(target);
    }
  };

  const handleCloseAutoOnboarding = () => {
    setAutoOnboardingOpen(false);
    const id = userIdentityRef.current;
    void persistOnboardingDone(id?.id, id?.email);
  };

  const isGuideModalOpen = autoOnboardingOpen || guideOpen;
  const isFirstVisitOnboarding = autoOnboardingOpen;

  const handleCloseModal = () => {
    if (autoOnboardingOpen) {
      handleCloseAutoOnboarding();
    } else {
      setGuideOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-dyvox-dark text-dyvox-text">
      <div className="flex">
        <Sidebar />
        <div className="flex-1 flex flex-col lg:pl-[256px] min-h-screen min-w-0 print-full-width">
          <Header
            workspaceName={workspaceName}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenGuide={() => setGuideOpen(true)}
          />

          {/* Dock flottant compact et centré Liquid Glass (Accueil / Analytique / Compte) */}
          <div className="px-3 sm:px-6 lg:px-8 pt-3 flex justify-center max-w-[1440px] w-full mx-auto no-print">
            <LiquidGlassTabBar
              labels={["Accueil", "Analytique", "Compte"]}
              defaultIndex={activeTab}
              activeIndex={activeTab}
              onChange={handleTabChange}
            />
            {canInstall && !isInstalled && (
              <button
                type="button"
                onClick={install}
                className="ml-4 inline-flex items-center gap-1.5 rounded-xl bg-dyvox-brand px-3 py-2 text-xs sm:text-sm font-bold text-white hover:bg-violet-600 shadow-dyvox-glow transition-all duration-200 active:scale-[0.98] whitespace-nowrap"
                aria-label={isIOS ? t(language, "pwa_install_ios") : t(language, "pwa_install")}
              >
                <Download className="w-3 h-3" />
                <span className="hidden sm:inline">
                  {isIOS ? t(language, "pwa_install_ios") : t(language, "pwa_install")}
                </span>
                {isIOS && iosInstructionsShown && (
                  <span className="ml-2 text-[10px] opacity-75">
                    {t(language, "pwa_ios_step1")}
                  </span>
                )}
              </button>
            )}
            {isIOS && iosInstructionsShown && (
              <div className="text-[10px] text-dyvox-muted mt-1">
                {t(language, "pwa_ios_step2")}
              </div>
            )}
          </div>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto print-full-width">
            {children}
          </main>
        </div>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <UsageGuideModal
        open={isGuideModalOpen}
        onClose={handleCloseModal}
        onSkip={handleCloseAutoOnboarding}
        firstVisitMode={isFirstVisitOnboarding}
      />
    </div>
  );
}
