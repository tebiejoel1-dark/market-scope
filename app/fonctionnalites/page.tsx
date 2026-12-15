"use client";

import Link from "next/link";
import {
  Building2, Users, Globe, Clock, DollarSign, BarChart3,
  Brain, MessageCircle, Bell, FileText, Search, StickyNote, ArrowRight,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { useLanguage, t, type Language } from "@/lib/language-provider";

export const dynamic = "force-dynamic";

const CAPABILITIES = [
  {
    icon: Building2,
    titleKey: "feature_1_title",
    descKey: "feature_1_desc",
  },
  {
    icon: Users,
    titleKey: "feature_2_title",
    descKey: "feature_2_desc",
  },
  {
    icon: Globe,
    titleKey: "feature_3_title",
    descKey: "feature_3_desc",
  },
  {
    icon: Clock,
    titleKey: "feature_4_title",
    descKey: "feature_4_desc",
  },
  {
    icon: DollarSign,
    titleKey: "feature_5_title",
    descKey: "feature_5_desc",
  },
  {
    icon: Brain,
    titleKey: "feature_6_title",
    descKey: "feature_6_desc",
  },
  {
    icon: BarChart3,
    titleKey: "feature_7_title",
    descKey: "feature_7_desc",
  },
  {
    icon: Bell,
    titleKey: "feature_8_title",
    descKey: "feature_8_desc",
  },
  {
    icon: MessageCircle,
    titleKey: "feature_9_title",
    descKey: "feature_9_desc",
  },
  {
    icon: FileText,
    titleKey: "feature_10_title",
    descKey: "feature_10_desc",
  },
  {
    icon: Search,
    titleKey: "feature_11_title",
    descKey: "feature_11_desc",
  },
  {
    icon: StickyNote,
    titleKey: "feature_12_title",
    descKey: "feature_12_desc",
  },
];

export default function FonctionnalitesPage() {
  const { language } = useLanguage();
  const T = (key: string, ...args: any[]): string => {
    return t(language, key, ...args).replace(/{brand}/g, "MarketScope");
  };

  return (
    <PublicShell>
      <section className="relative py-20 px-4 sm:px-6 border-b border-dyvox-border overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 70% 45% at 50% 0%, rgb(var(--primary-rgb) / 0.1), transparent 70%)",
          }}
        />
        <MotionHeroIn className="relative z-10 max-w-4xl mx-auto text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-dyvox-yellow">
            {T("features_title")}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            {T("features_h1")}{" "}
            <span className="text-dyvox-yellow">{T("features_highlight")}</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {T("features_sub")}
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <MotionStaggerItem key={cap.titleKey} index={idx}>
                <GlassCard className="p-6 space-y-3 h-full group">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-dyvox-text">{T(cap.titleKey)}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed">{T(cap.descKey)}</p>
                </GlassCard>
              </MotionStaggerItem>
            );
          })}
        </div>

        <MotionFadeIn className="text-center">
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-7 py-3.5 text-sm font-bold text-white hover:bg-violet-600 active:scale-[0.98] transition-all shadow-dyvox-glow"
          >
            {T("features_cta")}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
