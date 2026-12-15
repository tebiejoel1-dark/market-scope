"use client";

import Link from "next/link";
import { Briefcase, Code2, Compass, ShieldCheck, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { STUDIO_EXTERNAL_URL } from "@/lib/config";
import { useLanguage, t, type Language } from "@/lib/language-provider";

export const dynamic = "force-dynamic";

const POLES = [
  {
    icon: Code2,
    titleKey: "careers_pole_1_title",
    focusKey: "careers_pole_1_focus",
  },
  {
    icon: Compass,
    titleKey: "careers_pole_2_title",
    focusKey: "careers_pole_2_focus",
  },
  {
    icon: ShieldCheck,
    titleKey: "careers_pole_3_title",
    focusKey: "careers_pole_3_focus",
  },
];

const PRINCIPLES = [
  "careers_principle_1",
  "careers_principle_2",
  "careers_principle_3",
];

export default function RecrutementPage() {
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
            {T("careers_title")}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            {T("careers_h1")}{" "}
            <span className="text-dyvox-yellow">{T("careers_highlight")}</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {T("careers_sub")}
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-6 md:grid-cols-3">
          {POLES.map((pole, idx) => {
            const Icon = pole.icon;
            return (
              <MotionStaggerItem key={pole.titleKey} index={idx}>
                <GlassCard className="p-6 space-y-3 h-full group">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-dyvox-text">{T(pole.titleKey)}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed">{T(pole.focusKey)}</p>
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
                  <Briefcase className="w-3.5 h-3.5" />
                  {T("careers_way_title")}
                </div>
                <h2 className="text-2xl font-bold text-dyvox-text">
                  {T("careers_way_h2")}
                </h2>
                <ul className="space-y-3">
                  {PRINCIPLES.map((item, idx) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-dyvox-muted">
                      <CheckCircle2 className="w-4 h-4 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                      <span>{T(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/55 p-6 space-y-4">
                <h3 className="text-lg font-bold text-dyvox-text">{T("careers_spontaneous_title")}</h3>
                <p className="text-sm text-dyvox-muted leading-relaxed">
                  {T("careers_spontaneous_sub")}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={STUDIO_EXTERNAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-600 active:scale-[0.98] transition-all"
                  >
                    {T("codorah_portal")}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    href="/produits"
                    className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
                  >
                    {T("careers_view_products")}
                  </Link>
                </div>
              </div>
            </div>
          </GlassCard>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
