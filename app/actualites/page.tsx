"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Compass,
  Newspaper,
  Package,
  RefreshCw,
  Tag,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard, GlassImage } from "@/components/ui/glass-card";
import {
  MarketTrendsChart,
  type MarketTrendPoint,
} from "@/components/market/market-trends-chart";
import { BRAND_NAME, STUDIO_MEDIA } from "@/lib/config";
import { safeExternalHref } from "@/lib/utils";
import { useLanguage, t } from "@/lib/language-provider";

export const dynamic = "force-dynamic";

interface MarketNewsEvent {
  id: string;
  competitorName: string;
  sector: string | null;
  category: string;
  title: string;
  summary: string;
  importance: string;
  certainty: string;
  detectedAt: string;
  sourceUrl: string | null;
}

interface MarketNewsResponse {
  warning?: string;
  authenticated: boolean;
  hasHistory: boolean;
  hasSignalsHistory: boolean;
  hasPricingCurve: boolean;
  hasProductCurve: boolean;
  hasNewsCurve: boolean;
  period: "7j" | "14j" | "30j";
  lastUpdatedAt: string;
  activeSourcesCount: number;
  competitorsCount: number;
  series: MarketTrendPoint[];
  events: MarketNewsEvent[];
}

const CATEGORY_FILTERS = [
  { id: "all", labelKey: "news_cat_all" },
  { id: "actualite", labelKey: "news_cat_news" },
  { id: "prix", labelKey: "news_cat_pricing" },
  { id: "offre", labelKey: "news_cat_offers" },
  { id: "produit", labelKey: "news_cat_products" },
  { id: "fonctionnalite", labelKey: "news_cat_features" },
  { id: "communication", labelKey: "news_cat_communication" },
];

const CATEGORY_BADGES: Record<string, string> = {
  actualite: "news_badge_news",
  prix: "news_badge_pricing",
  offre: "news_badge_offers",
  produit: "news_badge_products",
  fonctionnalite: "news_badge_features",
  communication: "news_badge_communication",
  page: "news_badge_page",
};

function formatDateTimeFr(iso: string) {
  try {
    return new Date(iso).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function ActualitesPage() {
  const { language } = useLanguage();
  const T = useCallback(
    (key: string, ...args: any[]): string => {
      return t(language, key, ...args).replace(/{brand}/g, BRAND_NAME);
    },
    [language]
  );

  const [period, setPeriod] = useState<"7j" | "14j" | "30j">("14j");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [payload, setPayload] = useState<MarketNewsResponse>({
    authenticated: false,
    hasHistory: false,
    hasSignalsHistory: false,
    hasPricingCurve: false,
    hasProductCurve: false,
    hasNewsCurve: false,
    period: "14j",
    lastUpdatedAt: new Date().toISOString(),
    activeSourcesCount: 0,
    competitorsCount: 0,
    series: [],
    events: [],
  });

  const fetchMarketNews = useCallback(
    async (nextPeriod: "7j" | "14j" | "30j", nextCat: string) => {
      setErrorMsg("");
      try {
        const res = await fetch(
          `/api/market-news?period=${encodeURIComponent(nextPeriod)}&category=${encodeURIComponent(nextCat)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          throw new Error(T("news_no_history_action"));
        }
        const json = (await res.json()) as MarketNewsResponse;
        setPayload(json);
      } catch (err: any) {
        setErrorMsg(err?.message || T("news_no_history_action"));
      } finally {
        setLoading(false);
      }
    },
    [T]
  );

  useEffect(() => {
    setLoading(true);
    fetchMarketNews(period, category);
  }, [category, fetchMarketNews, period]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setErrorMsg("");
    try {
      if (payload.authenticated) {
        const res = await fetch("/api/market-news", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ period, category, scan: true }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || T("news_no_history_action"));
        }
        const json = (await res.json()) as MarketNewsResponse;
        setPayload(json);
        setErrorMsg(json.warning ?? "");
      } else {
        await fetchMarketNews(period, category);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || T("news_no_history_action"));
    } finally {
      setRefreshing(false);
    }
  };

  const kpis = useMemo(() => {
    return payload.series.reduce(
      (acc, pt) => ({
        total: acc.total + pt.totalSignals,
        news: acc.news + pt.marketNews,
        pricing: acc.pricing + pt.pricingMoves,
        product: acc.product + pt.productMoves,
      }),
      { total: 0, news: 0, pricing: 0, product: 0 }
    );
  }, [payload.series]);

  const categoryFilterLabel = (id: string) => {
    const match = CATEGORY_FILTERS.find((c) => c.id === id);
    return match ? T(match.labelKey) : id;
  };

  const categoryBadge = (cat: string) => {
    const key = CATEGORY_BADGES[cat];
    return key ? T(key) : cat;
  };

  return (
    <PublicShell>
      <section className="relative py-20 px-4 sm:px-6 border-b border-dyvox-border overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 45% at 50% 0%, rgb(var(--primary-rgb) / 0.1), transparent 70%)",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-4xl mx-auto text-center"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-dyvox-yellow">
            {T("news_title")}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            {T("news_title")}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {T("news_sub", BRAND_NAME)}
          </p>
        </motion.div>
      </section>

      <section className="py-12 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
        <GlassCard className="p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-xl border border-dyvox-border bg-dyvox-darker/70 p-1">
                {(["7j", "14j", "30j"] as const).map((p) => {
                  const active = period === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        active ? "text-white" : "text-dyvox-muted hover:text-dyvox-text"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="actualites-period-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-dyvox-brand shadow-sm -z-10"
                        />
                      )}
                      {p === "7j" ? T("news_period_7j") : p === "14j" ? T("news_period_14j") : T("news_period_30j")}
                    </button>
                  );
                })}
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filtrer par catégorie d'actualité"
                className="h-9 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50"
              >
                {CATEGORY_FILTERS.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {categoryFilterLabel(cat.id)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-dyvox-muted">
                <Clock className="w-3.5 h-3.5 text-dyvox-yellow" />
                {T("news_sync")} {formatDateTimeFr(payload.lastUpdatedAt)}
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing || loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-dyvox-brand px-4 py-2 text-xs font-bold text-white hover:bg-violet-600 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing ? T("news_refreshing") : T("news_refresh")}
              </button>
            </div>
          </div>
        </GlassCard>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-medium text-red-600 dark:text-red-400"
          >
            {errorMsg}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: T("news_signals"),
              value: payload.hasHistory ? String(kpis.total) : "0",
              sub: payload.authenticated ? T("news_verified_signals") : T("news_no_history_connect"),
              icon: Activity,
            },
            {
              label: T("news_news"),
              value: payload.hasHistory ? String(kpis.news) : "0",
              sub: T("news_editorial"),
              icon: Newspaper,
            },
            {
              label: T("news_pricing"),
              value: payload.hasHistory ? String(kpis.pricing) : "0",
              sub: T("news_price_moves"),
              icon: Tag,
            },
            {
              label: T("news_products"),
              value: payload.hasHistory ? String(kpis.product) : "0",
              sub: T("news_launches"),
              icon: Package,
            },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: idx * 0.04 }}
              >
                <GlassCard className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-dyvox-muted">
                        {stat.label}
                      </p>
                      <p className="mt-1.5 text-2xl font-extrabold text-dyvox-text tabular-nums">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-[11px] text-dyvox-muted">{stat.sub}</p>
                    </div>
                    <div className="w-9 h-9 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>

        {loading ? (
          <GlassCard strong className="p-8 animate-pulse space-y-4">
            <div className="h-5 w-64 rounded bg-dyvox-border/70" />
            <div className="h-60 w-full rounded-2xl bg-dyvox-border/40" />
          </GlassCard>
        ) : (
          <MarketTrendsChart
            series={payload.series}
            period={period}
            authenticated={payload.authenticated}
            hasSignalsHistory={payload.hasSignalsHistory}
            hasPricingCurve={payload.hasPricingCurve}
            hasProductCurve={payload.hasProductCurve}
            hasNewsCurve={payload.hasNewsCurve}
          />
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <GlassImage
            src={STUDIO_MEDIA.marketTrends}
            alt="Courbes de tendances sectorielles et signaux de marché"
            caption="Tendances de marché et mouvements tarifaires vérifiés"
          />
          <GlassImage
            src={STUDIO_MEDIA.dataReporting}
            alt="Synthèses stratégiques et nœuds de veille concurrentielle"
            caption="Signaux concurrentiels centralisés et sourcés"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-dyvox-text">
              {T("news_recent_title")}
            </h2>
            {payload.authenticated && (
              <span className="font-mono text-xs text-dyvox-muted">
                {payload.competitorsCount} {payload.competitorsCount === 1 ? "concurrent" : "concurrents"} · {payload.activeSourcesCount} {payload.activeSourcesCount === 1 ? "source" : "sources"} {T("news_active_sources")}
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!loading && payload.events.length === 0 ? (
              <motion.div
                key="empty-events"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <GlassCard strong className="p-10 text-center space-y-4">
                  <Compass className="w-9 h-9 text-dyvox-yellow mx-auto" />
                  <h3 className="text-lg font-bold text-dyvox-text">
                    {payload.authenticated
                      ? T("news_no_history_detected")
                      : T("news_no_history_connect")}
                  </h3>
                  <p className="text-sm text-dyvox-muted max-w-xl mx-auto leading-relaxed">
                    {payload.authenticated
                      ? T("news_no_history_action")
                      : T("news_no_history_sub")}
                  </p>
                  <div className="pt-1 flex flex-wrap justify-center gap-3">
                    <Link
                      href={payload.authenticated ? "/dashboard/sources" : "/auth/signup"}
                      className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-600 transition-colors"
                    >
                      {payload.authenticated ? T("news_manage_sources") : T("news_create_space")}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {!payload.authenticated && (
                      <Link
                        href="/auth/login"
                        className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-dyvox-text"
                      >
                        {T("news_login")}
                      </Link>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            ) : (
              <motion.div
                key={`events-${period}-${category}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid gap-5 md:grid-cols-2"
              >
                {payload.events.map((ev, idx) => (
                  <motion.div
                    key={ev.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.04 }}
                  >
                    <GlassCard className="p-6 h-full flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-dyvox-yellow/35 bg-dyvox-yellow/10 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-dyvox-yellow">
                            <Newspaper className="w-3 h-3" />
                            {categoryBadge(ev.category)}
                          </span>
                          <span className="font-mono text-[11px] text-dyvox-muted">
                            {ev.competitorName}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-dyvox-text leading-snug">
                          {ev.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-dyvox-muted leading-relaxed">
                          {ev.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-dyvox-border flex items-center justify-between gap-3 text-[11px]">
                        <span className="font-mono text-dyvox-muted">
                          {formatDateTimeFr(ev.detectedAt)}
                        </span>
                        {safeExternalHref(ev.sourceUrl) ? (
                          <a
                            href={safeExternalHref(ev.sourceUrl)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-dyvox-yellow hover:underline"
                          >
                            {T("news_source_verified")}
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-dyvox-muted">{T("news_source_recorded")}</span>
                        )}
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </PublicShell>
  );
}
