"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { BRAND_NAME, STUDIO_EXTERNAL_URL } from "@/lib/config";
import { cn } from "@/lib/utils";

export const PRIVACY_CONSENT_VERSION = "2026.1";
export const PRIVACY_CONSENT_STORAGE_KEY = "marketscope-privacy-consent-v1";
export const PRIVACY_ACCEPTED_EVENT = "marketscope-privacy-accepted";

interface StoredConsentRecord {
  version: string;
  accepted: boolean;
  acceptedAt: string;
}

export function readStoredPrivacyConsent(): boolean {
  try {
    const raw = window.localStorage.getItem(PRIVACY_CONSENT_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<StoredConsentRecord>;
    return (
      parsed?.accepted === true &&
      parsed?.version === PRIVACY_CONSENT_VERSION
    );
  } catch {
    return false;
  }
}

function persistPrivacyConsent(acceptedAt?: string): void {
  try {
    const payload: StoredConsentRecord = {
      version: PRIVACY_CONSENT_VERSION,
      accepted: true,
      acceptedAt: acceptedAt || new Date().toISOString(),
    };
    window.localStorage.setItem(
      PRIVACY_CONSENT_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Fallback géré en mémoire si le stockage navigateur est restreint
  }
}

async function syncConsentToUserMetadata(acceptedAt: string): Promise<void> {
  try {
    const supabase = createBrowserSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    if (
      meta.privacy_consent_accepted === true &&
      meta.privacy_consent_version === PRIVACY_CONSENT_VERSION
    ) {
      return;
    }
    await supabase.auth.updateUser({
      data: {
        privacy_consent_accepted: true,
        privacy_consent_version: PRIVACY_CONSENT_VERSION,
        privacy_consent_at: acceptedAt,
      },
    });
  } catch {
    // Ignorer si hors ligne ou session absente
  }
}

const FULL_POLICY_ARTICLES = [
  {
    title: "Article 1 — Objet et cadre d'utilisation",
    body: `${BRAND_NAME} (édité avec Codorah) fournit un environnement de veille concurrentielle reposant exclusivement sur l'observation de pages publiques accessibles et sur les paramètres configurés volontairement par votre entreprise.`,
  },
  {
    title: "Article 2 — Données traitées & cloisonnement multi-espaces",
    body: "Les informations professionnelles (profil entreprise, liste de concurrents, URLs surveillées, historiques différentiels, alertes, rapports et échanges assistant) sont rattachées à votre identifiant d'espace de travail et protégées par des règles d'isolation strictes côté serveur.",
  },
  {
    title: "Article 3 — Confidentialité & absence de cession tierce",
    body: "Vos données internes, commentaires d'équipe et rapports stratégiques ne sont jamais cédés, revendus ni utilisés pour alimenter l'espace d'un autre client.",
  },
  {
    title: "Article 4 — Sécurité technique & préférences locales",
    body: "L'application utilise le stockage local du navigateur et vos préférences de compte uniquement pour mémoriser vos paramètres essentiels : thème sombre/clair, acceptation des présentes conditions et progression de prise en main.",
  },
  {
    title: "Article 5 — Vos droits d'accès, d'export et de suppression",
    body: "Conformément aux principes de protection des données, vous pouvez exporter vos observations (CSV, Markdown, impression PDF) et modifier ou supprimer vos ressources à tout moment depuis votre tableau de bord.",
  },
];

export function FirstVisitGate({ children }: { children: React.ReactNode }) {
  const [consentState, setConsentState] = useState<
    "checking" | "required" | "accepted"
  >("checking");
  const [checked, setChecked] = useState(false);
  const [showFullPolicy, setShowFullPolicy] = useState(false);
  const [nudgeWarning, setNudgeWarning] = useState(false);

  const shellRef = useRef<HTMLDivElement>(null);
  const { ref: cardRef, handlers: cardHandlers } =
    useGlassHover<HTMLDivElement>(true);

  useEffect(() => {
    let cancelled = false;

    const resolveConsent = async () => {
      if (readStoredPrivacyConsent()) {
        if (!cancelled) setConsentState("accepted");
        void syncConsentToUserMetadata(new Date().toISOString());
        return;
      }

      try {
        const supabase = createBrowserSupabaseClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const meta = (user?.user_metadata || {}) as Record<string, unknown>;
        if (
          user &&
          meta.privacy_consent_accepted === true &&
          meta.privacy_consent_version === PRIVACY_CONSENT_VERSION
        ) {
          persistPrivacyConsent(
            typeof meta.privacy_consent_at === "string"
              ? meta.privacy_consent_at
              : undefined
          );
          if (!cancelled) {
            setConsentState("accepted");
            window.dispatchEvent(new Event(PRIVACY_ACCEPTED_EVENT));
          }
          return;
        }
      } catch {
        // Fallback vers validation locale requise
      }

      if (!cancelled) {
        setConsentState("required");
      }
    };

    void resolveConsent();

    return () => {
      cancelled = true;
    };
  }, []);

  const isBlocking = consentState !== "accepted";

  // Verrouiller l'application arrière-plan (scroll, focus, Tab, Échap) tant que non accepté
  useEffect(() => {
    const shellEl = shellRef.current as
      | (HTMLDivElement & { inert?: boolean })
      | null;
    if (shellEl) {
      shellEl.inert = isBlocking;
    }

    if (!isBlocking) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const blockEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setNudgeWarning(true);
      }
    };

    window.addEventListener("keydown", blockEscape, true);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", blockEscape, true);
      if (shellEl) {
        shellEl.inert = false;
      }
    };
  }, [isBlocking]);

  const handleBackdropAttempt = () => {
    setNudgeWarning(true);
  };

  const handleAccept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checked) {
      setNudgeWarning(true);
      return;
    }

    const acceptedAt = new Date().toISOString();
    persistPrivacyConsent(acceptedAt);
    void syncConsentToUserMetadata(acceptedAt);
    setNudgeWarning(false);
    setConsentState("accepted");
    window.dispatchEvent(new Event(PRIVACY_ACCEPTED_EVENT));
  };

  return (
    <>
      <div
        ref={shellRef}
        aria-hidden={isBlocking}
        className={cn(isBlocking && "pointer-events-none select-none")}
      >
        {children}
      </div>

      {/* Modale obligatoire et bloquante d'acceptation (1re visite uniquement) */}
      <AnimatePresence>
        {consentState === "required" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={handleBackdropAttempt}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-dyvox-dark/65 backdrop-blur-[5px] p-3 sm:p-5 no-print"
          >
            <motion.div
              ref={cardRef}
              onMouseMove={cardHandlers.onMouseMove}
              onMouseEnter={cardHandlers.onMouseEnter}
              onMouseLeave={cardHandlers.onMouseLeave}
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="privacy-consent-title"
              aria-describedby="privacy-consent-desc"
              className="glass-strong glass-spotlight rounded-[26px] max-w-[500px] w-full max-h-[94dvh] overflow-y-auto shadow-2xl"
            >
              <div className="relative z-[3] p-6 sm:p-8 pb-0 sm:pb-0">
                <div className="flex items-center justify-between">
                  <BrandLogo size="sm" />
                  <ThemeToggle />
                </div>
                <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-2xl text-dyvox-yellow bg-dyvox-yellow/10">
                  <ShieldCheck size={25} />
                </div>
                <h2 id="privacy-consent-title" className="mt-4 text-2xl sm:text-[27px] font-extrabold tracking-[-.045em]">
                  Conditions de confidentialité
                </h2>
                <p id="privacy-consent-desc" className="mt-3 text-sm leading-relaxed text-dyvox-muted">
                  Vos sources, vos analyses et vos notes restent dans votre espace de travail.
                  Vous pouvez exporter ou supprimer vos données à tout moment.
                </p>
                <div className="mt-5 rounded-xl border border-dyvox-border bg-dyvox-dark/55 overflow-hidden">
                  <button type="button" onClick={() => setShowFullPolicy(prev => !prev)}
                    aria-expanded={showFullPolicy} className="flex items-center gap-2 w-full p-4 text-[13px] font-semibold text-left hover:text-dyvox-yellow">
                    <FileText size={16} className="text-dyvox-yellow" />
                    Lire les conditions complètes
                    {showFullPolicy ? <ChevronUp className="ml-auto" size={16} /> : <ChevronDown className="ml-auto" size={16} />}
                  </button>
                  <AnimatePresence initial={false}>
                    {showFullPolicy && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="border-t border-dyvox-border overflow-hidden"
                      >
                        <div className="p-4 space-y-4 text-[13px]">
                          {FULL_POLICY_ARTICLES.map((art) => (
                            <div key={art.title} className="space-y-1">
                              <h4 className="font-bold text-dyvox-text">
                                {art.title}
                              </h4>
                              <p className="text-dyvox-muted leading-relaxed">
                                {art.body}
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Validation explicite */}
              <form
                onSubmit={handleAccept}
                className="relative z-[3] p-6 sm:px-8 space-y-5"
              >
                <label
                  htmlFor="privacy-consent-checkbox"
                  className="flex items-start gap-3 cursor-pointer"
                >
                  <span className="relative flex items-center justify-center mt-0.5 flex-shrink-0">
                    <input
                      id="privacy-consent-checkbox"
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setChecked(e.target.checked);
                        if (e.target.checked) setNudgeWarning(false);
                      }}
                      className="peer sr-only"
                      required
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "w-5 h-5 rounded-md border peer-focus-visible:ring-2 peer-focus-visible:ring-dyvox-yellow flex items-center justify-center transition-all",
                        checked
                          ? "bg-dyvox-brand border-dyvox-brand text-white shadow-sm"
                          : "border-dyvox-muted bg-dyvox-panel"
                      )}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </span>

                  <span className="text-xs sm:text-[13px] text-dyvox-text leading-snug select-none">
                    J&apos;ai lu et j&apos;accepte les{" "}
                    <strong className="font-semibold">
                      conditions d’utilisation et de confidentialité
                    </strong>{" "}
                    de {BRAND_NAME}.
                  </span>
                </label>

                {nudgeWarning && !checked && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-dyvox-danger"
                  >
                    Acceptation requise : cochez la case ci-dessus puis cliquez sur le bouton pour accéder à {BRAND_NAME}.
                  </p>
                )}

                <div className="space-y-4">
                  <button
                    type="submit"
                    disabled={!checked}
                    className={cn(
                      "w-full inline-flex items-center justify-center gap-2 rounded-xl bg-dyvox-brand text-white px-5 py-3 text-xs sm:text-sm font-bold transition-all",
                      checked
                        ? "hover:bg-violet-600 shadow-dyvox-glow active:scale-[0.98]"
                        : "opacity-60 cursor-not-allowed"
                    )}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    J&apos;accepte les conditions de confidentialité
                  </button>
                  <a href={STUDIO_EXTERNAL_URL} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 text-xs font-semibold text-dyvox-muted hover:text-dyvox-yellow">
                    Codorah <ArrowUpRight size={13} />
                  </a>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
