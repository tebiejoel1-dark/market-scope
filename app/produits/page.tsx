"use client";

import Link from "next/link";
import { Globe, Layers, BarChart3, Bell, MessageCircle, FileText, ArrowRight, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard, GlassImage } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { STUDIO_MEDIA } from "@/lib/config";
import { useLanguage, t, type Language } from "@/lib/language-provider";

export const dynamic = "force-dynamic";

const MODULES = [
  {
    code: "Module 01",
    titleKey: "products_module_01_title",
    descKey: "products_module_01_desc",
    icon: Globe,
    highlights: [
      "products_module_01_h1",
      "products_module_01_h2",
      "products_module_01_h3",
    ],
  },
  {
    code: "Module 02",
    titleKey: "products_module_02_title",
    descKey: "products_module_02_desc",
    icon: BarChart3,
    highlights: [
      "products_module_02_h1",
      "products_module_02_h2",
      "products_module_02_h3",
    ],
  },
  {
    code: "Module 03",
    titleKey: "products_module_03_title",
    descKey: "products_module_03_desc",
    icon: MessageCircle,
    highlights: [
      "products_module_03_h1",
      "products_module_03_h2",
      "products_module_03_h3",
    ],
  },
];

const AUDIENCES = [
  {
    roleKey: "products_audience_1_role",
    needsKey: "products_audience_1_needs",
    icon: Layers,
  },
  {
    roleKey: "products_audience_2_role",
    needsKey: "products_audience_2_needs",
    icon: FileText,
  },
  {
    roleKey: "products_audience_3_role",
    needsKey: "products_audience_3_needs",
    icon: Bell,
  },
];

export default function ProduitsPage() {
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
            {T("products_title")}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            {T("products_h1")}{" "}
            <span className="text-dyvox-yellow">{T("products_highlight")}</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {T("products_sub")}
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-6 lg:grid-cols-3">
          {MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <MotionStaggerItem key={mod.code} index={idx}>
                <GlassCard className="p-6 h-full flex flex-col group">
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-dyvox-yellow">
                      {mod.code}
                    </span>
                    <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h2 className="text-lg font-bold text-dyvox-text mb-2">{T(mod.titleKey)}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed mb-5">{T(mod.descKey)}</p>
                  <ul className="mt-auto space-y-2.5 pt-4 border-t border-dyvox-border">
                    {mod.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-dyvox-text">
                        <CheckCircle2 className="w-4 h-4 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                        <span>{T(h)}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </MotionStaggerItem>
            );
          })}
        </div>

        <GlassImage
          src={STUDIO_MEDIA.dataReporting}
          alt={T("products_data_reporting_alt")}
          caption={`${T("products_title")} — Collecte, comparatifs tarifaires et synthèse marché`}
          aspectClassName="aspect-[21/9]"
        />

        <div className="pt-2">
          <MotionFadeIn>
            <h2 className="text-2xl font-bold text-dyvox-text mb-6 text-center">
              {T("products_for_teams")}
            </h2>
          </MotionFadeIn>
          <div className="grid gap-5 md:grid-cols-3">
            {AUDIENCES.map((aud, idx) => {
              const Icon = aud.icon;
              return (
                <MotionStaggerItem key={aud.roleKey} index={idx}>
                  <GlassCard className="p-6 space-y-3 h-full">
                    <Icon className="w-5 h-5 text-dyvox-yellow" />
                    <h3 className="text-base font-semibold text-dyvox-text">{T(aud.roleKey)}</h3>
                    <p className="text-sm text-dyvox-muted leading-relaxed">{T(aud.needsKey)}</p>
                  </GlassCard>
                </MotionStaggerItem>
              );
            })}
          </div>
        </div>

        <MotionFadeIn>
          <GlassCard strong className="gradient-border p-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold text-dyvox-text">{T("products_start")}</h3>
                <p className="text-sm text-dyvox-muted mt-1">
                  {T("products_start_sub")}
                </p>
              </div>
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-6 py-3 text-sm font-bold text-white hover:bg-violet-600 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                {T("products_create_space")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </GlassCard>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
