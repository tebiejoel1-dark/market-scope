"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, ShieldCheck, Eye, Layers, CheckCircle2, ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard, GlassImage } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { STUDIO_EXTERNAL_URL, STUDIO_MEDIA } from "@/lib/config";
import { useLanguage, t, type Language } from "@/lib/language-provider";

export const dynamic = "force-dynamic";

const COMMITMENTS = [
  {
    icon: Eye,
    titleKey: "about_commitment_1_title",
    descKey: "about_commitment_1_desc",
  },
  {
    icon: ShieldCheck,
    titleKey: "about_commitment_2_title",
    descKey: "about_commitment_2_desc",
  },
  {
    icon: Layers,
    titleKey: "about_commitment_3_title",
    descKey: "about_commitment_3_desc",
  },
];

const QUALITY_POINTS = [
  "about_quality_point_1",
  "about_quality_point_2",
  "about_quality_point_3",
  "about_quality_point_4",
];

export default function EntreprisePage() {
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
            {T("about_title")}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            Transformer la veille en{" "}
            <span className="text-dyvox-yellow">{T("about_highlight")}</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {T("about_sub")}
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-6 md:grid-cols-3">
          {COMMITMENTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <MotionStaggerItem key={item.titleKey} index={idx}>
                <GlassCard className="p-6 space-y-3 h-full group">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-dyvox-text">{T(item.titleKey)}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed">{T(item.descKey)}</p>
                </GlassCard>
              </MotionStaggerItem>
            );
          })}
        </div>

        <MotionFadeIn>
          <GlassCard strong className="p-8">
            <div className="grid gap-8 md:grid-cols-2 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-dyvox-yellow">
                  <Building2 className="w-3.5 h-3.5" />
                  {T("about_quality_title")}
                </div>
                <h2 className="text-2xl font-bold text-dyvox-text">
                  {T("about_quality_h2")}
                </h2>
                <p className="text-sm text-dyvox-muted leading-relaxed">
                  {T("about_quality_sub")}
                </p>
              </div>

              <ul className="space-y-3">
                {QUALITY_POINTS.map((pt, idx) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 rounded-xl border border-dyvox-border bg-dyvox-darker/55 p-3.5 text-sm text-dyvox-text"
                  >
                    <CheckCircle2 className="w-4 h-4 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                    <span>{T(pt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </GlassCard>
        </MotionFadeIn>

        <div className="grid gap-6 md:grid-cols-2">
          <GlassImage
            src={STUDIO_MEDIA.analyticsDashboard}
            alt="Radar concurrentiel et suivi continu des sources"
            caption="Pilotage temps réel des indicateurs et variations tarifaires"
          />
          <GlassImage
            src={STUDIO_MEDIA.marketCharts}
            alt="Comparatifs tarifaires et offres commerciales"
            caption="Comparatifs multi-concurrents et restitutions exécutives"
          />
        </div>

        <MotionFadeIn className="text-center flex flex-wrap justify-center gap-3">
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-6 py-3 text-sm font-bold text-white hover:bg-violet-600 active:scale-[0.98] transition-all"
          >
            {T("about_create_space")}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href={STUDIO_EXTERNAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
          >
            {T("codorah_portal")}
            <ArrowUpRight className="w-4 h-4 text-dyvox-yellow" />
          </a>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
