"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Lock,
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

const PRIVACY_PILLARS = [
  {
    icon: Lock,
    title: "Cloisonnement strict par espace",
    desc: "Vos concurrents, captures, analyses et notes stratégiques restent strictement isolés au sein de votre organisation.",
  },
  {
    icon: ShieldCheck,
    title: "Sessions & échanges protégés",
    desc: "Chiffrement des communications, contrôle d'accès par espace de travail et validation stricte des entrées.",
  },
  {
    icon: Eye,
    title: "Zéro revente ni croisement",
    desc: "Aucune donnée saisie ou collectée dans votre espace n'est revendue, publiée ou partagée avec des tiers.",
  },
  {
    icon: FileText,
    title: "Transparence & maîtrise totale",
    desc: "Chaque information affiche sa source et sa date. Vous gardez le contrôle de vos exports et suppressions.",
  },
];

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

  const isBlocking = consentState === "required";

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
        {isBlocking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={handleBackdropAttempt}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#050507]/85 backdrop-blur-xl p-3 sm:p-5 no-print"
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
              className="glass-strong glass-spotlight gradient-border rounded-3xl max-w-2xl w-full max-h-[92dvh] flex flex-col overflow-hidden"
            >
              {/* En-tête fixe */}
              <div className="relative z-[3] flex items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-7 sm:pt-6 border-b border-dyvox-border">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <BrandLogo size="sm" />
                    <span className="inline-flex items-center gap-1 rounded-full border border-dyvox-yellow/35 bg-dyvox-yellow/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-dyvox-yellow">
                      <Lock className="w-3 h-3" />
                      Confidentialité · v{PRIVACY_CONSENT_VERSION}
                    </span>
                  </div>
                  <h2
                    id="privacy-consent-title"
                    className="text-lg sm:text-2xl font-extrabold tracking-tight text-dyvox-text"
                  >
                    Conditions d&apos;utilisation et de confidentialité
                  </h2>
                  <p
                    id="privacy-consent-desc"
                    className="text-xs sm:text-sm text-dyvox-muted leading-relaxed"
                  >
                    Avant d&apos;accéder à {BRAND_NAME}, veuillez prendre connaissance de nos
                    engagements de protection des données et confirmer votre accord.
                  </p>
                </div>

                <div className="flex-shrink-0">
                  <ThemeToggle />
                </div>
              </div>

              {/* Corps défilant responsive */}
              <div className="relative z-[3] flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {PRIVACY_PILLARS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-dyvox-border bg-dyvox-darker/65 p-3.5 sm:p-4 space-y-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg border border-dyvox-yellow/30 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center flex-shrink-0">
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <h3 className="text-xs sm:text-sm font-bold text-dyvox-text leading-snug">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-xs text-dyvox-muted leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Aperçu complet dépliable + lien portail officiel Codorah */}
                <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/55 overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setShowFullPolicy((prev) => !prev)}
                      aria-expanded={showFullPolicy}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-dyvox-text hover:text-dyvox-yellow transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-dyvox-yellow" />
                      <span>
                        Aperçu complet des règles d&apos;utilisation et de protection des données
                      </span>
                      {showFullPolicy ? (
                        <ChevronUp className="w-3.5 h-3.5 text-dyvox-muted" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-dyvox-muted" />
                      )}
                    </button>

                    <a
                      href={STUDIO_EXTERNAL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-dyvox-yellow hover:underline"
                    >
                      Portail Codorah
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>

                  <AnimatePresence initial={false}>
                    {showFullPolicy && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="border-t border-dyvox-border overflow-hidden"
                      >
                        <div className="p-4 space-y-3 max-h-52 overflow-y-auto text-xs">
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

              {/* Pied de modale fixe : case à cocher obligatoire + bouton principal */}
              <form
                onSubmit={handleAccept}
                className="relative z-[3] px-5 py-4 sm:px-7 sm:py-5 border-t border-dyvox-border bg-dyvox-darker/75 space-y-3.5"
              >
                <label
                  htmlFor="privacy-consent-checkbox"
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-3.5 cursor-pointer transition-colors",
                    checked
                      ? "border-dyvox-yellow/55 bg-dyvox-yellow/10"
                      : nudgeWarning
                      ? "border-dyvox-danger/60 bg-dyvox-danger/10"
                      : "border-dyvox-border bg-dyvox-dark/60 hover:border-dyvox-yellow/40"
                  )}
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
                        "w-5 h-5 rounded-md border flex items-center justify-center transition-all",
                        checked
                          ? "bg-dyvox-brand border-dyvox-brand text-dyvox-ink shadow-sm"
                          : "border-dyvox-border bg-dyvox-panel"
                      )}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </span>

                  <span className="text-xs sm:text-[13px] text-dyvox-text leading-snug select-none">
                    J&apos;ai lu et j&apos;accepte les{" "}
                    <strong className="font-semibold">
                      Conditions d&apos;utilisation et la Politique de confidentialité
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

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[11px] font-mono text-dyvox-muted">
                    Mémorisation unique · Accès sécurisé et confidentiel
                  </p>
                  <button
                    type="submit"
                    disabled={!checked}
                    className={cn(
                      "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-dyvox-brand text-dyvox-ink px-5 py-3 text-xs sm:text-sm font-bold transition-all",
                      checked
                        ? "hover:bg-[#EAB308] shadow-dyvox-glow active:scale-[0.98]"
                        : "opacity-45 cursor-not-allowed"
                    )}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    J&apos;accepte les conditions de confidentialité
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
