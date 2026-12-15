"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Building2,
  Globe,
  AlertTriangle,
  FileText,
  LogOut,
  Clock,
  DollarSign,
  Brain,
  MessageCircle,
  ShieldCheck,
  BarChart3,
  Newspaper,
  Menu,
  X,
  Search,
  HelpCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BrandLogo } from "@/components/ui/brand-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { useGlassHover } from "@/hooks/use-glass-hover";
import { cn } from "@/lib/utils";

const navigationGroups = [
  {
    label: "Vue d'ensemble",
    items: [
      { name: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
      { name: "Entreprise", href: "/dashboard/company", icon: Building2 },
    ],
  },
  {
    label: "Veille & Collecte",
    items: [
      { name: "Concurrents", href: "/dashboard/competitors", icon: Users },
      { name: "Comparatif", href: "/dashboard/comparison", icon: BarChart3 },
      { name: "Sources", href: "/dashboard/sources", icon: Globe },
      { name: "Changements", href: "/dashboard/changes", icon: Clock },
      { name: "Offres", href: "/dashboard/offers", icon: DollarSign },
    ],
  },
  {
    label: "Stratégie & Actions",
    items: [
      { name: "Analyses", href: "/dashboard/analyses", icon: Brain },
      { name: "Assistant", href: "/dashboard/assistant", icon: MessageCircle },
      { name: "Alertes", href: "/dashboard/alerts", icon: AlertTriangle },
      { name: "Rapports", href: "/dashboard/reports", icon: FileText },
      { name: "Paramètres", href: "/dashboard/settings", icon: ShieldCheck },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { ref: asideRef, handlers: asideHandlers } = useGlassHover<HTMLElement>(true);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // redirection garantie après tentative de fermeture de session
    } finally {
      setIsMobileMenuOpen(false);
      router.push("/auth/login");
      router.refresh();
    }
  };

  return (
    <>
      {!isMobileMenuOpen && (
        <button
          type="button"
          className="lg:hidden fixed top-3 left-3.5 z-50 p-2 rounded-xl glass-strong border border-dyvox-border text-dyvox-text hover:border-dyvox-yellow/40 active:scale-[0.97] transition-all shadow-sm"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Ouvrir le menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        ref={asideRef}
        onMouseMove={asideHandlers.onMouseMove}
        onMouseEnter={asideHandlers.onMouseEnter}
        onMouseLeave={asideHandlers.onMouseLeave}
        className={cn(
          "glass-strong glass-spotlight fixed inset-y-0 left-0 z-40 w-[256px] rounded-none border-y-0 border-l-0 text-dyvox-text flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="relative z-[3] flex items-center justify-between px-4 h-16 border-b border-dyvox-border">
          <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
            <BrandLogo size="sm" />
          </Link>
          <div className="flex items-center gap-1.5 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-xl glass border border-dyvox-border text-dyvox-muted hover:text-dyvox-text transition-colors"
              aria-label="Fermer le menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Menu du tableau de bord"
          className="relative z-[3] flex-1 px-3 py-4 space-y-5 overflow-y-auto"
        >
          {navigationGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-dyvox-muted">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "relative group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60",
                      isActive
                        ? "text-dyvox-yellow font-semibold"
                        : "text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover/45"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-dyvox-yellow/12 border border-dyvox-yellow/30 shadow-sm -z-10"
                      />
                    )}
                    <Icon
                      className={cn(
                        "w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-105",
                        isActive ? "text-dyvox-yellow" : "group-hover:text-dyvox-text"
                      )}
                    />
                    <span className="truncate">{item.name}</span>
                    {isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-dyvox-yellow" />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="relative z-[3] p-3 border-t border-dyvox-border bg-dyvox-darker/45">
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-dyvox-muted hover:text-dyvox-danger hover:bg-dyvox-danger/10 rounded-xl transition-colors border border-transparent disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            <span>{signingOut ? "Déconnexion…" : "Déconnexion"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export function Header({
  workspaceName,
  onOpenSearch,
  onOpenGuide,
}: {
  workspaceName: string;
  onOpenSearch?: () => void;
  onOpenGuide?: () => void;
}) {
  const { ref, handlers } = useGlassHover<HTMLElement>(true);

  return (
    <header
      ref={ref}
      onMouseMove={handlers.onMouseMove}
      onMouseEnter={handlers.onMouseEnter}
      onMouseLeave={handlers.onMouseLeave}
      className="glass-strong glass-spotlight sticky top-0 z-30 flex h-16 items-center justify-between gap-2 sm:gap-4 border-x-0 border-t-0 rounded-none px-3 sm:px-6 lg:px-8 transition-all duration-300"
    >
      <div className="relative z-[3] flex items-center gap-3 min-w-0 pl-12 lg:pl-0">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-dyvox-text truncate">
            {workspaceName || "Mon espace"}
          </p>
          <p className="hidden sm:block text-xs text-dyvox-muted truncate">
            Espace de veille active
          </p>
        </div>
      </div>

      <div className="relative z-[3] flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl glass border border-dyvox-border text-xs font-medium text-dyvox-muted hover:text-dyvox-text hover:border-dyvox-yellow/40 active:scale-[0.97] transition-all"
            title="Recherche globale (⌘K)"
            aria-label="Ouvrir la recherche globale"
          >
            <Search className="w-3.5 h-3.5 text-dyvox-yellow" />
            <span className="hidden sm:inline">Rechercher…</span>
            <kbd className="hidden md:inline-block rounded bg-dyvox-dark px-1.5 py-0.5 font-mono text-[10px] border border-dyvox-border text-dyvox-muted">
              ⌘K
            </kbd>
          </button>
        )}

        {onOpenGuide && (
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl glass border border-dyvox-border text-xs font-medium text-dyvox-muted hover:text-dyvox-text hover:border-dyvox-yellow/40 active:scale-[0.97] transition-all"
            title="Guide d'utilisation"
            aria-label="Ouvrir le guide d'utilisation"
          >
            <HelpCircle className="w-3.5 h-3.5 text-dyvox-yellow" />
            <span className="hidden sm:inline">Guide</span>
          </button>
        )}

        <Link
          href="/actualites"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass border border-dyvox-border text-xs font-medium text-dyvox-muted hover:text-dyvox-text hover:border-dyvox-yellow/40 transition-all"
        >
          <Newspaper className="w-3.5 h-3.5 text-dyvox-yellow" />
          <span>Actualités marché</span>
        </Link>

        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-dyvox-success/30 bg-dyvox-success/10">
          <span className="w-1.5 h-1.5 rounded-full bg-dyvox-success animate-pulse" />
          <span className="font-mono text-[11px] font-medium text-dyvox-success">Actif</span>
        </div>

        <ThemeToggle showLabel className="hidden sm:inline-flex" />
        <ThemeToggle className="sm:hidden" />
      </div>
    </header>
  );
}
