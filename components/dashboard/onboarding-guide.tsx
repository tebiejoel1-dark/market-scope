"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  Circle,
  FileText,
  Globe,
  HelpCircle,
  MessageCircle,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { BRAND_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";

export interface OnboardingChecklistStatus {
  workspaceId: string | null;
  hasCompanyDetails: boolean;
  hasCompetitors: boolean;
  hasSources: boolean;
  hasChanges: boolean;
  hasReportsOrOffers: boolean;
}

const GUIDE_TABS = [
  {
    id: "start",
    label: "Démarrage rapide",
    icon: Sparkles,
    title: `Bien démarrer avec ${BRAND_NAME}`,
    intro:
      "Configurez votre environnement de veille en quelques minutes pour transformer chaque variation publique en décision exploitable.",
    points: [
      {
        title: "1. Qualifier votre entreprise",
        desc: "Renseignez votre secteur, vos offres et marchés cibles dans Entreprise afin de contextualiser les synthèses et priorités.",
        href: "/dashboard/company",
        cta: "Profil entreprise",
      },
      {
        title: "2. Ajouter vos concurrents",
        desc: "Enregistrez vos concurrents directs ou émergents, classez-les par groupes et assignez un niveau de priorité.",
        href: "/dashboard/competitors",
        cta: "Gérer les concurrents",
      },
      {
        title: "3. Connecter les pages à surveiller",
        desc: "Ajoutez les pages tarifs, produits, offres ou actualités puis lancez votre première collecte en temps réel.",
        href: "/dashboard/sources",
        cta: "Configurer les sources",
      },
    ],
  },
  {
    id: "signals",
    label: "Signaux & Tarifs",
    icon: Globe,
    title: "Surveillance différentielle & Offres",
    intro:
      "Chaque collecte compare le contenu exact avant et après modification sans surcharger le fil de bruit technique.",
    points: [
      {
        title: "Fil des changements multi-critères",
        desc: "Filtrez par concurrent, catégorie, importance, certitude et période. Ajoutez vos notes internes et exportez en CSV.",
        href: "/dashboard/changes",
        cta: "Ouvrir les changements",
      },
      {
        title: "Suivi des offres & variations de prix",
        desc: "Repérez hausses, baisses et nouvelles promotions avec indication stricte du niveau de certitude (Confirmé, Incertain ou Indisponible).",
        href: "/dashboard/offers",
        cta: "Voir les offres",
      },
      {
        title: "Actualités du marché",
        desc: "Consultez les courbes temporelles multi-séries (signaux, tarifs, produits, actualités) actualisées à la demande.",
        href: "/actualites",
        cta: "Page Actualités",
      },
    ],
  },
  {
    id: "strategy",
    label: "Analyses & Assistant",
    icon: BarChart3,
    title: "Analyses structurées & Comparatif",
    intro:
      "Chaque insight sépare nettement les faits observés des interprétations, hypothèses et recommandations d'action.",
    points: [
      {
        title: "Comparateur côte à côte",
        desc: "Sélectionnez deux concurrents ou plus pour comparer leurs tarifs, fonctionnalités, offres et lacunes sur 9 critères.",
        href: "/dashboard/comparison",
        cta: "Ouvrir le comparatif",
      },
      {
        title: "Analyses IA sourcées",
        desc: "Évaluez chaque analyse (Pertinente, Insuffisante, Incorrecte) et retrouvez systématiquement l'URL source d'origine.",
        href: "/dashboard/analyses",
        cta: "Voir les analyses",
      },
      {
        title: "Assistant conversationnel de veille",
        desc: "Posez vos questions en langage naturel : l'assistant s'appuie uniquement sur les données collectées dans votre espace.",
        href: "/dashboard/assistant",
        cta: "Interroger l'assistant",
      },
    ],
  },
  {
    id: "actions",
    label: "Alertes & Rapports",
    icon: FileText,
    title: "Alertes ciblées, Rapports & Raccourcis",
    intro:
      "Automatisez la diffusion des évolutions critiques à votre équipe et exportez vos synthèses prêtes à partager.",
    points: [
      {
        title: "Centre d'alertes & préférences",
        desc: "Choisissez les catégories prioritaires et la fréquence (Immédiat, Hebdomadaire, Mensuel) par canal e-mail ou in-app.",
        href: "/dashboard/alerts",
        cta: "Régler les alertes",
      },
      {
        title: "Rapports PDF & Markdown",
        desc: "Générez des synthèses exécutives à la demande ou planifiées et imprimez-les proprement en PDF.",
        href: "/dashboard/reports",
        cta: "Créer un rapport",
      },
      {
        title: "Recherche globale instantanée (⌘K)",
        desc: "Appuyez sur ⌘K (ou Ctrl+K) depuis n'importe quelle page du tableau de bord pour retrouver un concurrent, tarif ou rapport.",
        href: "/dashboard",
        cta: "Revenir à l'accueil",
      },
    ],
  },
] as const;

export function UsageGuideModal({
  open,
  onClose,
  onSkip,
  firstVisitMode = false,
}: {
  open: boolean;
  onClose: () => void;
  onSkip?: () => void;
  firstVisitMode?: boolean;
}) {
  const pathname = usePathname();
  const isInDashboard = pathname?.startsWith("/dashboard") ?? false;
  const [activeTab, setActiveTab] = useState<string>(GUIDE_TABS[0].id);

  useEffect(() => {
    if (open) {
      setActiveTab(GUIDE_TABS[0].id);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const currentIndex = Math.max(
    0,
    GUIDE_TABS.findIndex((t) => t.id === activeTab)
  );
  const currentTab = GUIDE_TABS[currentIndex] || GUIDE_TABS[0];
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < GUIDE_TABS.length - 1;
  const progressPct = Math.round(((currentIndex + 1) / GUIDE_TABS.length) * 100);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={cn(
            "fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-md p-3 sm:p-4 no-print",
            firstVisitMode ? "z-[120]" : "z-50"
          )}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={
              firstVisitMode
                ? `Onboarding de première visite — ${BRAND_NAME}`
                : `Guide d'utilisation ${BRAND_NAME}`
            }
            className="glass-strong rounded-3xl max-w-3xl w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-8 space-y-5 sm:space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/35 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  {firstVisitMode && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-dyvox-yellow/35 bg-dyvox-yellow/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-dyvox-yellow">
                      <Sparkles className="w-3 h-3" />
                      Bienvenue · Guide d&apos;onboarding ({currentIndex + 1}/{GUIDE_TABS.length})
                    </span>
                  )}
                  <h2 className="text-lg sm:text-xl font-bold text-dyvox-text">
                    {firstVisitMode
                      ? `Découvrir ${BRAND_NAME} en 4 étapes`
                      : `Guide d'utilisation ${BRAND_NAME}`}
                  </h2>
                  <p className="text-xs text-dyvox-muted">
                    Parcours pas à pas, bonnes pratiques et raccourcis de votre espace de veille
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl border border-dyvox-border hover:bg-dyvox-panelHover text-dyvox-muted hover:text-dyvox-text transition-colors flex-shrink-0"
                aria-label="Fermer le guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {firstVisitMode && (
              <div className="h-1.5 w-full rounded-full bg-dyvox-border overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: progressPct / 100 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full origin-left rounded-full bg-dyvox-brand"
                />
              </div>
            )}

            {/* Navigation par onglets avec ressort */}
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-dyvox-border bg-dyvox-darker/65 p-1.5">
              {GUIDE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors",
                      active ? "text-dyvox-ink" : "text-dyvox-muted hover:text-dyvox-text"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`guide-tab-pill-${firstVisitMode ? "fv" : "std"}`}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-dyvox-brand shadow-sm -z-10"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-dyvox-text">{currentTab.title}</h3>
                  <p className="text-xs sm:text-sm text-dyvox-muted leading-relaxed">
                    {currentTab.intro}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {currentTab.points.map((pt) => {
                    const resolvedHref =
                      !isInDashboard && pt.href.startsWith("/dashboard")
                        ? "/auth/signup"
                        : pt.href;
                    const resolvedCta =
                      !isInDashboard && pt.href.startsWith("/dashboard")
                        ? "Activer cet espace"
                        : pt.cta;
                    return (
                      <div
                        key={pt.title}
                        className="rounded-2xl border border-dyvox-border bg-dyvox-darker/55 p-4 flex flex-col justify-between gap-3 hover:border-dyvox-yellow/40 transition-colors"
                      >
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold text-dyvox-text">{pt.title}</h4>
                          <p className="text-xs text-dyvox-muted leading-relaxed">{pt.desc}</p>
                        </div>
                        <Link
                          href={resolvedHref}
                          onClick={onClose}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-dyvox-yellow hover:underline"
                        >
                          {resolvedCta}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-dyvox-border text-xs text-dyvox-muted">
              <span className="inline-flex items-center gap-2 font-mono text-[11px]">
                <Search className="w-3.5 h-3.5 text-dyvox-yellow flex-shrink-0" />
                <span>
                  Astuce : utilisez <kbd className="rounded border border-dyvox-border bg-dyvox-dark px-1.5 py-0.5 text-dyvox-text">⌘K</kbd> ou <kbd className="rounded border border-dyvox-border bg-dyvox-dark px-1.5 py-0.5 text-dyvox-text">Ctrl+K</kbd> dans votre espace pour rechercher.
                </span>
              </span>

              <div className="flex flex-wrap items-center justify-end gap-2">
                {firstVisitMode && (
                  <button
                    type="button"
                    onClick={onSkip ?? onClose}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dyvox-border px-3.5 py-2 text-xs font-medium text-dyvox-muted hover:text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
                  >
                    Passer
                  </button>
                )}

                {hasPrev && (
                  <button
                    type="button"
                    onClick={() => setActiveTab(GUIDE_TABS[currentIndex - 1].id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dyvox-border bg-dyvox-dark/60 px-3.5 py-2 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Précédent
                  </button>
                )}

                {hasNext ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab(GUIDE_TABS[currentIndex + 1].id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-dyvox-brand px-4 py-2 text-xs font-bold text-dyvox-ink hover:bg-[#EAB308] active:scale-[0.98] transition-all"
                  >
                    Suivant
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <>
                    {firstVisitMode && !isInDashboard && (
                      <Link
                        href="/auth/signup"
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-dyvox-yellow/40 bg-dyvox-yellow/10 px-3.5 py-2 text-xs font-semibold text-dyvox-yellow hover:bg-dyvox-yellow/20 transition-colors"
                      >
                        Créer un espace
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-dyvox-brand px-4 py-2 text-xs font-bold text-dyvox-ink hover:bg-[#EAB308] active:scale-[0.98] transition-all"
                    >
                      {firstVisitMode ? "Terminer l'onboarding" : "Compris"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function OnboardingChecklistCard({
  status,
  onOpenGuide,
}: {
  status: OnboardingChecklistStatus;
  onOpenGuide?: () => void;
}) {
  const storageKey = `marketscope-onboarding-dismissed-${status.workspaceId || "default"}`;
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(storageKey) === "1");
    } catch {
      setDismissed(false);
    }
  }, [storageKey]);

  const { ref, handlers } = useGlassHover<HTMLDivElement>(true);

  const steps = useMemo(
    () => [
      {
        id: "company",
        label: "Compléter votre profil entreprise",
        done: status.hasCompanyDetails,
        href: "/dashboard/company",
        icon: Building2,
      },
      {
        id: "competitors",
        label: "Ajouter au moins un concurrent",
        done: status.hasCompetitors,
        href: "/dashboard/competitors",
        icon: Users,
      },
      {
        id: "sources",
        label: "Surveiller une page web",
        done: status.hasSources,
        href: "/dashboard/sources",
        icon: Globe,
      },
      {
        id: "changes",
        label: "Consulter les signaux détectés",
        done: status.hasChanges,
        href: "/dashboard/changes",
        icon: Bell,
      },
      {
        id: "reports",
        label: "Suivre une offre ou générer un rapport",
        done: status.hasReportsOrOffers,
        href: "/dashboard/reports",
        icon: MessageCircle,
      },
    ],
    [status]
  );

  const completedCount = steps.filter((s) => s.done).length;
  const pct = Math.round((completedCount / steps.length) * 100);
  const allDone = completedCount === steps.length;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // ignore storage errors
    }
  };

  if (dismissed || allDone) {
    return null;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handlers.onMouseMove}
      onMouseEnter={handlers.onMouseEnter}
      onMouseLeave={handlers.onMouseLeave}
      className="glass-strong glass-spotlight rounded-2xl p-4 sm:p-5 mb-5 no-print"
    >
      <div className="relative z-[3] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl border border-dyvox-yellow/35 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-dyvox-text">
                  Prise en main rapide de votre espace
                </h2>
                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-dyvox-yellow/15 border border-dyvox-yellow/35 text-dyvox-yellow tabular-nums">
                  {completedCount}/{steps.length} · {pct}%
                </span>
              </div>
              <p className="text-xs text-dyvox-muted">
                Complétez ces étapes pour alimenter vos tableaux, alertes et courbes en temps réel.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 rounded-xl border border-dyvox-border bg-dyvox-dark/60 px-3 py-1.5 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-dyvox-yellow" />
                Guide complet
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              className="p-1.5 rounded-xl border border-dyvox-border text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover transition-colors"
              aria-label="Masquer la liste de démarrage"
              title="Masquer (le guide reste accessible depuis la barre supérieure)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-dyvox-border overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: Math.max(0.06, pct / 100) }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full origin-left rounded-full bg-dyvox-brand"
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Link
                key={step.id}
                href={step.href}
                className={cn(
                  "group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-all",
                  step.done
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-dyvox-border bg-dyvox-darker/55 text-dyvox-text hover:border-dyvox-yellow/45"
                )}
              >
                {step.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-dyvox-muted group-hover:text-dyvox-yellow flex-shrink-0 transition-colors" />
                )}
                <span className="font-medium leading-snug truncate flex-1">{step.label}</span>
                <Icon className="w-3.5 h-3.5 opacity-60 flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
