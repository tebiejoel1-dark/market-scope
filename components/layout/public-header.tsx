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
import { useLanguage, t, type Language } from "@/lib/language-provider";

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

export function PublicHeader({ language, setLanguage }: { language: Language; setLanguage: (lang: Language) => void }) {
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
      className="glass-strong glass-spotlight sticky top-0 z-30 border-x-0 border-t-0 rounded-none transition-all duration-300 overflow-x-hidden"
    >
      <div className="relative z-[3] max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-1 sm:gap-2">
        <Link
          href="/"
          className="focus:outline-none flex-shrink-0 transition-transform duration-200 hover:scale-[1.01]"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size="sm" />
        </Link>

        {/* Navigation centrale : cachée sur tablette et mobile, affichée sur desktop xl+ */}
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
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover/60 transition-all duration-200 whitespace-nowrap"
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
                  "relative px-2 py-1 rounded-xl transition-colors duration-200 whitespace-nowrap",
                  active
                    ? "text-dyvox-yellow font-semibold"
                    : "text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover/45"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="public-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-dyvox-yellow/12 border border-dyvox-yellow/25 -z-10"
                  />
                )}
                {navLabel(item.labelKey)}
              </Link>
            );
          })}
        </nav>

        {/* Actions à droite : toujours compactes */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
          {/* Bouton Télécharger l'app (disponible sur desktop et tablette, pas en mobile drawer) */}
          {canInstall && !isInstalled && (
            <button
              type="button"
              onClick={install}
              className="inline-flex items-center gap-1 rounded-xl bg-dyvox-brand px-2 py-1 text-xs font-bold text-white hover:bg-violet-600 shadow-dyvox-glow transition-all duration-200 active:scale-[0.98] whitespace-nowrap"
              aria-label={isIOS ? t(language, "pwa_install_ios") : t(language, "pwa_install")}
            >
              <Download className="w-3 h-3" />
              <span className="hidden sm:inline">
                {isIOS ? t(language, "pwa_install_ios") : t(language, "pwa_install")}
              </span>
            </button>
          )}
          {isIOS && iosInstructionsShown && (
            <div className="text-[10px] text-dyvox-muted">
              {t(language, "pwa_ios_step2")}
            </div>
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
            className="inline-flex items-center gap-1 rounded-xl border border-dyvox-border bg-dyvox-dark px-2 py-1 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
            aria-label={t(language, "nav_lang")}
          >
            <Globe className="w-3 h-3" />
            <span className="hidden sm:inline">{language === "fr" ? "FR" : "EN"}</span>
          </button>
          <Link
            href="/auth/login"
            className="hidden sm:inline-flex items-center px-2 py-1 text-xs font-medium text-dyvox-muted hover:text-dyvox-text transition-colors whitespace-nowrap"
          >
            {t(language, "nav_login")}
          </Link>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-1 rounded-xl bg-dyvox-brand px-2 py-1 text-xs font-bold text-white hover:bg-violet-600 transition-all duration-200 shadow-sm hover:shadow-dyvox-glow active:scale-[0.98] whitespace-nowrap"
          >
            {t(language, "nav_signup")}
            <ChevronRight className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 rounded-xl glass border border-dyvox-border text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
            aria-label={mobileOpen ? t(language, "nav_close") : t(language, "nav_open")}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: "auto" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong xl:hidden border-x-0 border-b-0 overflow-hidden overflow-y-auto max-h-[calc(100vh-4rem)]"
          >
            <div className="px-4 py-4 space-y-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  pathname === "/" ? "bg-dyvox-yellow/12 text-dyvox-yellow" : "text-dyvox-text hover:bg-dyvox-panelHover"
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
                      active ? "bg-dyvox-yellow/12 text-dyvox-yellow" : "text-dyvox-text hover:bg-dyvox-panelHover"
                    )}
                  >
                    {navLabel(item.labelKey)}
                  </Link>
                );
              })}
              <div className="pt-2 mt-2 border-t border-dyvox-border flex gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-dyvox-border text-sm font-semibold text-dyvox-text"
                >
                  {t(language, "nav_login")}
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-dyvox-brand text-sm font-bold text-white"
                >
                  {t(language, "nav_signup")}
                </Link>
              </div>
              {canInstall && !isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    install();
                  }}
                  className="mt-2 flex-1 text-center py-2.5 rounded-xl bg-dyvox-brand text-xs font-bold text-white hover:bg-violet-600 shadow-dyvox-glow"
                >
                  {t(language, "pwa_install")}
                  <Download className="w-3 h-3 ml-2" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
