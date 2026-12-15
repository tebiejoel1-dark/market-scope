"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Globe, Compass, Bell, FileText, TrendingUp, Shield,
  ArrowRight, ChevronRight, Layers, Check,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { WorkspaceLoader } from "@/components/ui/page-loader";
import { SplashScreen } from "@/components/landing/SplashScreen";
import { GlassCard, GlassImage } from "@/components/ui/glass-card";
import { BRAND_NAME, BRAND_MARK_PATH, STUDIO_MEDIA } from "@/lib/config";
import { useLanguage, t } from "@/lib/language-provider";
import type { Language } from "@/lib/language-provider";

const MarketScope3DExperience = dynamic(
  () => import("@/components/landing/MarketScope3DExperience"),
  {
    ssr: false,
    loading: () => (
      <WorkspaceLoader
        title={t("fr", "common_loading")}
        subtitle={t("fr", "home_capabilities_sub").replace("{brand}", BRAND_NAME)}
        className="min-h-[100dvh] rounded-none border-none"
      />
    ),
  }
);

function T(lang: Language, key: string, ...args: any[]): string {
  return t(lang, key, ...args).replace(/{brand}/g, BRAND_NAME);
}

export default function RootPage() {
  const { language, setLanguage } = useLanguage();
  const [splashVisible, setSplashVisible] = useState(true);

  const CAPABILITY_PILLARS = [
    {
      value: T(language, "home_cap_detail_4steps"),
      label: T(language, "home_cap_label_4steps"),
      detail: T(language, "home_cap_detail_4steps_sub"),
    },
    {
      value: T(language, "home_cap_detail_7signals"),
      label: T(language, "home_cap_label_7signals"),
      detail: T(language, "home_cap_detail_7signals_sub"),
    },
    {
      value: T(language, "home_cap_detail_realtime"),
      label: T(language, "home_cap_label_realtime"),
      detail: T(language, "home_cap_detail_realtime_sub"),
    },
    {
      value: T(language, "home_cap_detail_traceable"),
      label: T(language, "home_cap_label_traceable"),
      detail: T(language, "home_cap_detail_traceable_sub"),
    },
  ];

  const FEATURES = [
    {
      icon: <Globe className="w-5 h-5" />,
      title: T(language, "home_feature_title_1"),
      desc: T(language, "home_feature_desc_1"),
    },
    {
      icon: <Compass className="w-5 h-5" />,
      title: T(language, "home_feature_title_2"),
      desc: T(language, "home_feature_desc_2"),
    },
    {
      icon: <Bell className="w-5 h-5" />,
      title: T(language, "home_feature_title_3"),
      desc: T(language, "home_feature_desc_3"),
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: T(language, "home_feature_title_4"),
      desc: T(language, "home_feature_desc_4"),
    },
    {
      icon: <FileText className="w-5 h-5" />,
      title: T(language, "home_feature_title_5"),
      desc: T(language, "home_feature_desc_5"),
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: T(language, "home_feature_title_6"),
      desc: T(language, "home_feature_desc_6"),
    },
  ];

  const handleSplashComplete = useCallback(() => {
    setSplashVisible(false);
    import("gsap/ScrollTrigger")
      .then(({ ScrollTrigger }) => {
        ScrollTrigger.refresh();
      })
      .catch(() => {});
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-dyvox-dark text-dyvox-text">
      {splashVisible && <SplashScreen language={language} onComplete={handleSplashComplete} />}

      <PublicHeader language={language} setLanguage={setLanguage} />

      <main className="flex-1">
        {/* Hero fluide sans bannière quadrillée */}
        <section className="relative overflow-hidden pt-20 pb-20 px-4 sm:px-6 bg-dyvox-dark">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 48% at 50% 0%, rgb(var(--primary-rgb) / 0.11), transparent 72%)",
            }}
          />

          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-dyvox-text leading-[1.08] text-balance"
            >
              {T(language, "home_hero_title")} {""}
              <span className="text-dyvox-yellow">{T(language, "home_hero_highlight")}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed"
            >
              {T(language, "home_hero_sub")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
            >
              <Link
                href="/auth/signup"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-dyvox-brand px-7 py-3.5 text-sm font-bold text-white hover:bg-violet-600 transition-all duration-200 shadow-dyvox-glow active:scale-[0.98]"
              >
                {T(language, "home_cta_create")}
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection("journey")}
                className="glass glass-spotlight w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-all duration-200"
              >
                <Layers className="w-4 h-4 text-dyvox-yellow" />
                {T(language, "home_cta_discover")}
              </button>
            </motion.div>
          </div>
        </section>

        {/* Piliers */}
        <section className="glass border-x-0 rounded-none py-10 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
            {CAPABILITY_PILLARS.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="text-center space-y-1"
              >
                <p className="font-mono text-xl sm:text-2xl font-bold text-dyvox-yellow tracking-tight">
                  {item.value}
                </p>
                <p className="text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  {item.label}
                </p>
                <p className="text-[11px] text-dyvox-muted">{item.detail}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Expérience interactive en 4 Étapes */}
        <div id="journey">
          <MarketScope3DExperience />
        </div>

        {/* Section Avantages */}
        <section id="features" className="py-24 px-4 sm:px-6 bg-dyvox-dark">
          <div className="max-w-6xl mx-auto space-y-14">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="text-center max-w-2xl mx-auto"
            >
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-dyvox-yellow">
                {T(language, "home_capabilities")}
              </span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-dyvox-text">
                {T(language, "home_capabilities_sub")}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-dyvox-muted leading-relaxed">
                {T(language, "home_capabilities_desc")}
              </p>
            </motion.div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, idx) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                >
                  <GlassCard className="p-6 group h-full">
                    <div className="w-11 h-11 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center mb-5 transition-transform duration-200 group-hover:scale-105">
                      {f.icon}
                    </div>
                    <h3 className="text-base font-bold text-dyvox-text mb-2">{f.title}</h3>
                    <p className="text-sm text-dyvox-muted leading-relaxed">{f.desc}</p>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <GlassImage
                src={STUDIO_MEDIA.analyticsDashboard}
                alt="Visualisation des tendances et indicateurs de veille concurrentielle"
                caption="Analyse en continu des variations de marché et signaux concurrentiels"
              />
              <GlassImage
                src={STUDIO_MEDIA.marketCharts}
                alt="Comparatif tarifaire et courbes d'évolution des offres"
                caption="Suivi des prix, offres commerciales et évolutions sectorielles"
              />
            </div>

            <div className="text-center flex flex-wrap items-center justify-center gap-6">
              <Link
                href="/fonctionnalites"
                className="inline-flex items-center gap-2 text-sm font-semibold text-dyvox-yellow hover:underline"
              >
                {T(language, "home_features_all")}
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/actualites"
                className="inline-flex items-center gap-2 text-sm font-semibold text-dyvox-text hover:text-dyvox-yellow transition-colors"
              >
                {T(language, "home_market_news")}
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* CTA Final */}
        <section className="py-20 px-4 sm:px-6 bg-dyvox-darker border-t border-dyvox-border">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl mx-auto"
          >
            <GlassCard strong className="gradient-border p-8 sm:p-12 text-center relative overflow-hidden">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 65% 50% at 50% 100%, rgb(var(--primary-rgb) / 0.08), transparent)",
                }}
              />
              <div className="relative z-10 flex flex-col items-center">
                <img
                  src={BRAND_MARK_PATH}
                  alt={BRAND_NAME}
                  className="h-14 w-14 rounded-2xl shadow-dyvox-glow mb-6"
                />
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-dyvox-text">
                  {T(language, "home_cta_title")}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-dyvox-muted max-w-lg">
                  {T(language, "home_cta_sub")}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-dyvox-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-dyvox-success" />
                    {T(language, "home_iso_space")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-dyvox-success" />
                    {T(language, "home_sourced_analysis")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-dyvox-success" />
                    {T(language, "home_dark_light")}
                  </span>
                </div>
                <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <Link
                    href="/auth/signup"
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-dyvox-brand px-7 py-3.5 text-sm font-bold text-white hover:bg-violet-600 transition-all shadow-dyvox-glow"
                  >
                    {T(language, "home_cta_create_space")}
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/tarifs"
                    className="glass inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-all"
                  >
                    {T(language, "home_cta_pricing")}
                  </Link>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </section>
      </main>

      <PublicFooter language={language} setLanguage={setLanguage} />
    </div>
  );
}
