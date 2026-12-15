"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { STUDIO_EXTERNAL_URL } from "@/lib/config";
import { cn } from "@/lib/utils";

export const PUBLIC_NAV_LINKS: Array<{
  label: string;
  href: string;
  external?: boolean;
}> = [
  { label: "Produits", href: "/produits" },
  { label: "Fonctionnalités", href: "/fonctionnalites" },
  { label: "Tarifs", href: "/tarifs" },
  { label: "Offres", href: "/offres" },
  { label: "Actualités", href: "/actualites" },
  { label: "Recrutement", href: "/recrutement" },
  { label: "Entreprise", href: STUDIO_EXTERNAL_URL, external: true },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { ref, handlers } = useGlassHover<HTMLElement>(true);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      ref={ref}
      onMouseMove={handlers.onMouseMove}
      onMouseEnter={handlers.onMouseEnter}
      onMouseLeave={handlers.onMouseLeave}
      className="glass-strong glass-spotlight sticky top-0 z-30 border-x-0 border-t-0 rounded-none transition-all duration-300"
    >
      <div className="relative z-[3] max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="focus:outline-none flex-shrink-0 transition-transform duration-200 hover:scale-[1.01]"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size="sm" />
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 text-xs font-medium"
        >
          {PUBLIC_NAV_LINKS.map((item) => {
            const active = !item.external && pathname === item.href;

            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 rounded-xl text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover/60 transition-all duration-200 whitespace-nowrap"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-75" />
                </a>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-2.5 xl:px-3 py-1.5 rounded-xl transition-colors duration-200 whitespace-nowrap",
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
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <ThemeToggle />
          <Link
            href="/auth/login"
            className="hidden sm:inline-flex items-center px-2.5 xl:px-3 py-2 text-xs font-medium text-dyvox-muted hover:text-dyvox-text transition-colors whitespace-nowrap"
          >
            Connexion
          </Link>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-1 rounded-xl bg-dyvox-brand px-3 sm:px-3.5 py-2 text-xs font-bold text-dyvox-ink hover:bg-[#EAB308] transition-all duration-200 shadow-sm hover:shadow-dyvox-glow active:scale-[0.98] whitespace-nowrap"
          >
            Démarrer
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl glass border border-dyvox-border text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
            aria-label={mobileOpen ? "Fermer la navigation" : "Ouvrir la navigation"}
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
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong lg:hidden border-x-0 border-b-0 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  pathname === "/" ? "bg-dyvox-yellow/12 text-dyvox-yellow" : "text-dyvox-text hover:bg-dyvox-panelHover"
                )}
              >
                Accueil
              </Link>
              {PUBLIC_NAV_LINKS.map((item) => {
                if (item.external) {
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-dyvox-text hover:bg-dyvox-panelHover transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 text-dyvox-yellow" />
                    </a>
                  );
                }

                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                      active ? "bg-dyvox-yellow/12 text-dyvox-yellow" : "text-dyvox-text hover:bg-dyvox-panelHover"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-2 mt-2 border-t border-dyvox-border flex gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-dyvox-border text-sm font-semibold text-dyvox-text"
                >
                  Connexion
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-dyvox-brand text-sm font-bold text-dyvox-ink"
                >
                  Créer un espace
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
