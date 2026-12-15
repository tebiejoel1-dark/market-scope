"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronRight, Download, Menu, X, Globe } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { usePWAInstall } from "@/hooks/use-pwa-install";
import { STUDIO_EXTERNAL_URL } from "@/lib/config";
import { cn } from "@/lib/utils";
import { t, type Language } from "@/lib/language-provider";

export const PUBLIC_NAV_LINKS: Array<{
  labelKey: string;
  href: string;
  external?: boolean;
}> = [
  { labelKey: "nav_products", href: "/produits" },
  { labelKey: "nav_features", href: "/fonctionnalites" },
  { labelKey: "nav_pricing", href: "/tarifs" },
  { labelKey: "nav_offers", href: "/offres" },
  { labelKey: "nav_news", href: "/actualites" },
  { labelKey: "nav_careers", href: "/recrutement" },
  { labelKey: "nav_company", href: STUDIO_EXTERNAL_URL, external: true },
];

export function PublicHeader({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { ref, handlers } = useGlassHover<HTMLElement>(true);
  const { canInstall, install, isInstalled, isIOS, iosInstructionsShown } = usePWAInstall();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navLabel = (key: string) => t(language, key);

  return (
    <header
      ref={ref}
      onMouseMove={handlers.onMouseMove}
      onMouseEnter={handlers.onMouseEnter}
      onMouseLeave={handlers.onMouseLeave}
      className="glass-strong glass-spotlight sticky top-0 z-30 border-x-0 border-t-0 rounded-none transition-all duration-300"
    >
      <div className="relative z-[3] max-w-7xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2 overflow-hidden">
        <Link
          href="/"
          className="focus:outline-none shrink-0 transition-transform duration-200 hover:scale-[1.01]"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size="sm" compactMobile />
        </Link>

        {/* Navigation centrale : desktop xl+ uniquement */}
        <nav
          aria-label="Navigation principale"
          className="hidden xl:flex items-center gap-0.5 text-xs font-medium"
        >
          {PUBLIC_NAV_LINKS.map((item) => {
            const active = !item.external && pathname === item.href;

            if (item.external) {
              return (
                <a
                  key={item.labelKey}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover/60 transition-all duration-200 whitespace-nowrap"
                >
                  <span>{navLabel(item.labelKey)}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-75" />
                </a>
              );
            }

            return (
              <Link
                key={item.labelKey}
                href={item.href}
                className={cn(
                  "relative px-2.5 py-1.5 rounded-xl transition-colors duration-200 whitespace-nowrap",
                  active
                    ? "text-dyvox-yellow font-semibold"
                    : "text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover/45"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="public-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-dyvox-yellow/15 border border-dyvox-yellow/30 -z-10"
                  />
                )}
                {navLabel(item.labelKey)}
              </Link>
            );
          })}
        </nav>

        {/* Actions à droite : sur mobile (<768px), uniquement thème + burger pour éviter tout débordement */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {canInstall && !isInstalled && (
            <button
              type="button"
              onClick={install}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-dyvox-yellow/35 bg-dyvox-yellow/12 px-2.5 py-1.5 text-xs font-semibold text-dyvox-yellow hover:bg-dyvox-brand hover:text-white hover:border-transparent transition-all duration-200 active:scale-[0.98] whitespace-nowrap"
              aria-label={isIOS ? t(language, "pwa_install_ios") : t(language, "pwa_install")}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isIOS ? t(language, "pwa_install_ios") : t(language, "pwa_install")}</span>
            </button>
          )}

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
            className="hidden md:inline-flex items-center gap-1 rounded-xl border border-dyvox-border bg-dyvox-panel px-2.5 py-2 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
            aria-label={t(language, "nav_lang")}
          >
            <Globe className="w-3.5 h-3.5 text-dyvox-yellow" />
            <span>{language === "fr" ? "FR" : "EN"}</span>
          </button>

          <Link
            href="/auth/login"
            className="hidden md:inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-dyvox-muted hover:text-dyvox-text transition-colors whitespace-nowrap"
          >
            {t(language, "nav_login")}
          </Link>

          <Link
            href="/auth/signup"
            className="hidden md:inline-flex items-center gap-1 rounded-xl bg-dyvox-brand px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-600 transition-all duration-200 shadow-sm hover:shadow-dyvox-glow active:scale-[0.98] whitespace-nowrap"
          >
            {t(language, "nav_signup")}
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 rounded-xl glass border border-dyvox-border text-dyvox-text hover:border-dyvox-yellow/40 transition-colors shrink-0"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t(language, "nav_close") : t(language, "nav_open")}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Menu déroulant mobile & tablette : tous les liens + Langue + Connexion + Créer un espace + PWA */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong xl:hidden border-x-0 border-b border-dyvox-border overflow-hidden overflow-y-auto max-h-[calc(100dvh-4rem)]"
          >
            <div className="px-4 py-4 space-y-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  pathname === "/"
                    ? "bg-dyvox-yellow/15 text-dyvox-yellow font-semibold"
                    : "text-dyvox-text hover:bg-dyvox-panelHover"
                )}
              >
                {t(language, "nav_home")}
              </Link>
              {PUBLIC_NAV_LINKS.map((item) => {
                if (item.external) {
                  return (
                    <a
                      key={item.labelKey}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-dyvox-text hover:bg-dyvox-panelHover transition-colors"
                    >
                      <span>{navLabel(item.labelKey)}</span>
                      <ArrowUpRight className="w-4 h-4 text-dyvox-yellow" />
                    </a>
                  );
                }

                const active = pathname === item.href;
                return (
                  <Link
                    key={item.labelKey}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                      active
                        ? "bg-dyvox-yellow/15 text-dyvox-yellow font-semibold"
                        : "text-dyvox-text hover:bg-dyvox-panelHover"
                    )}
                  >
                    {navLabel(item.labelKey)}
                  </Link>
                );
              })}

              {/* Sélecteur de langue dans le menu mobile */}
              <div className="pt-2 mt-2 border-t border-dyvox-border flex items-center justify-between px-3 py-2">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-dyvox-muted">
                  <Globe className="w-4 h-4 text-dyvox-yellow" />
                  {t(language, "nav_lang")}
                </span>
                <div className="inline-flex rounded-xl border border-dyvox-border bg-dyvox-darker p-1 gap-1">
                  {(["fr", "en"] as const).map((langOption) => (
                    <button
                      key={langOption}
                      type="button"
                      onClick={() => setLanguage(langOption)}
                      className={cn(
                        "px-3 py-1 rounded-lg text-xs font-bold uppercase transition-colors",
                        language === langOption
                          ? "bg-dyvox-brand text-white shadow-sm"
                          : "text-dyvox-muted hover:text-dyvox-text"
                      )}
                    >
                      {langOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions compte bien lisibles et cliquables */}
              <div className="pt-2 border-t border-dyvox-border grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5">
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 px-3 rounded-xl border border-dyvox-border bg-dyvox-panel text-sm font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
                >
                  {t(language, "nav_login")}
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-dyvox-brand text-sm font-bold text-white hover:bg-violet-600 transition-colors shadow-dyvox-glow"
                >
                  <span>{t(language, "nav_signup")}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Installation PWA dans le menu mobile */}
              {canInstall && !isInstalled && (
                <div className="pt-1 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      install();
                      if (!isIOS) setMobileOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-dyvox-yellow/35 bg-dyvox-yellow/15 text-xs font-bold text-dyvox-yellow hover:bg-dyvox-brand hover:text-white hover:border-transparent transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t(language, "pwa_settings_button")}</span>
                  </button>
                  {isIOS && iosInstructionsShown && (
                    <p className="text-[11px] text-center text-dyvox-muted px-2">
                      {t(language, "pwa_ios_step1")} → {t(language, "pwa_ios_step2")}
                    </p>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
