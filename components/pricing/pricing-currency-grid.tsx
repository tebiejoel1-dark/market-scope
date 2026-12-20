"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Calculator, Check, Layers, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { BRAND_NAME, STUDIO_EXTERNAL_URL } from "@/lib/config";
import {
  SUPPORTED_CURRENCIES,
  calculateCustomQuoteEur,
  formatConvertedPrice,
  resolvePlanEurPrice,
  type CurrencyCode,
} from "@/lib/pricing";
import { useLanguage, t, type Language } from "@/lib/language-provider";

export interface SubscriptionPlanRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  max_competitors: number;
  max_sources: number;
  collection_frequency: string;
  max_ai_analyses_per_month: number;
  max_reports_per_month: number;
  max_members: number;
}

const FREQUENCY_LABELS: Record<string, string> = {
  manual: "pricing_freq_manual",
  daily: "pricing_freq_daily",
  twice_daily: "pricing_freq_twice_daily",
  hourly: "pricing_freq_hourly",
};

function formatQuota(lang: Language, n: number, unitKey: string) {
  const T = (key: string) => t(lang, key);
  return n === -1 ? `${T(unitKey)} illimités` : `${n} ${T(unitKey)}`;
}

export function PricingCurrencyGrid({
  plans,
  language,
}: {
  plans: SubscriptionPlanRow[] | null;
  language: Language;
}) {
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");
  const [annual, setAnnual] = useState(false);

  const [competitors, setCompetitors] = useState(12);
  const [sources, setSources] = useState(40);
  const [members, setMembers] = useState(4);
  const [frequency, setFrequency] = useState<"daily" | "twice_daily" | "hourly">("twice_daily");

  const T = (key: string, ...args: any[]): string => {
    return t(language, key, ...args).replace(/{brand}/g, BRAND_NAME);
  };

  const customEur = useMemo(
    () => calculateCustomQuoteEur({ competitors, sources, members, frequency }),
    [competitors, frequency, members, sources]
  );

  return (
    <div className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <GlassCard className="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sélecteur de devise">
              <span className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted mr-1">
                {T("pricing_currency")}
              </span>
              {SUPPORTED_CURRENCIES.map((cur) => {
                const active = currency === cur.code;
                return (
                  <button
                    key={cur.code}
                    type="button"
                    onClick={() => setCurrency(cur.code)}
                    className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors duration-200 ${
                      active
                        ? "text-white"
                        : "text-dyvox-muted hover:text-dyvox-text"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pricing-currency-pill"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-dyvox-brand shadow-sm -z-10"
                      />
                    )}
                    {cur.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center rounded-xl border border-dyvox-border bg-dyvox-darker/70 p-1 text-xs self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  !annual ? "bg-dyvox-brand text-white font-semibold" : "text-dyvox-muted hover:text-dyvox-text"
                }`}
              >
                {T("pricing_monthly")}
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  annual ? "bg-dyvox-brand text-white font-semibold" : "text-dyvox-muted hover:text-dyvox-text"
                }`}
              >
                {T("pricing_annual")}
              </button>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {!plans?.length ? (
        <GlassCard strong className="p-10 text-center max-w-2xl mx-auto space-y-4">
          <Layers className="w-10 h-10 text-dyvox-yellow mx-auto" />
          <h2 className="text-xl font-bold text-dyvox-text">
            {T(plans ? "pricing_catalog_unpublished" : "catalog_unavailable")}
          </h2>
          <p className="text-sm text-dyvox-muted leading-relaxed">
            {T(plans ? "pricing_catalog_sub" : "pricing_catalog_alternative")}
          </p>
          <div className="pt-2">
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-6 py-3 text-sm font-bold text-white hover:bg-violet-600 transition-colors"
            >
              {T("pricing_create_space")}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </GlassCard>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan, index) => {
            const highlighted = index === 1 || (plans.length === 1 && index === 0);
            const baseEur = resolvePlanEurPrice(plan.code, plan.max_competitors, index);
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.38, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <GlassCard
                  strong={highlighted}
                  className={`p-7 h-full flex flex-col ${
                    highlighted ? "gradient-border ring-1 ring-dyvox-yellow/40" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h2 className="text-xl font-bold text-dyvox-text">{plan.name}</h2>
                    {highlighted && (
                      <span className="rounded-full bg-dyvox-brand px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                        {T("pricing_recommended")}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-dyvox-muted min-h-[42px]">
                    {plan.description || T("pricing_plan_desc")}
                  </p>

                  <div className="my-5 py-4 border-y border-dyvox-border space-y-1.5">
                    <motion.p
                      key={`${plan.id}-${currency}-${annual}`}
                      initial={{ opacity: 0.4, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-3xl font-extrabold text-dyvox-text tabular-nums"
                    >
                      {baseEur === 0 ? T("pricing_on_subscription") : formatConvertedPrice(baseEur, currency, annual)}
                      {baseEur > 0 && (
                        <span className="text-xs font-normal text-dyvox-muted"> {T("pricing_per_month")}</span>
                      )}
                    </motion.p>
                    {baseEur > 0 && (
                      <p className="font-mono text-[11px] text-dyvox-muted">
                        {formatConvertedPrice(baseEur, "EUR", annual)} ·{" "}
                        {formatConvertedPrice(baseEur, "USD", annual)} ·{" "}
                        {formatConvertedPrice(baseEur, "XOF", annual)} ·{" "}
                        {formatConvertedPrice(baseEur, "JPY", annual)}
                      </p>
                    )}
                    <p className="font-mono text-xs uppercase tracking-wider text-dyvox-yellow pt-1">
                      {T(FREQUENCY_LABELS[plan.collection_frequency] || plan.collection_frequency)}
                    </p>
                  </div>

                  <ul className="space-y-3 text-sm text-dyvox-text flex-1">
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-dyvox-yellow flex-shrink-0" />
                      <span>{formatQuota(language, plan.max_competitors, "pricing_competitors")}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-dyvox-yellow flex-shrink-0" />
                      <span>{formatQuota(language, plan.max_sources, "pricing_sources")}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-dyvox-yellow flex-shrink-0" />
                      <span>{formatQuota(language, plan.max_ai_analyses_per_month, "pricing_ai_analyses")}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-dyvox-yellow flex-shrink-0" />
                      <span>{formatQuota(language, plan.max_reports_per_month, "pricing_reports")}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-dyvox-yellow flex-shrink-0" />
                      <span>{formatQuota(language, plan.max_members, "pricing_members")}</span>
                    </li>
                  </ul>

                  <Link
                    href="/auth/signup"
                    className={`mt-7 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all active:scale-[0.98] ${
                      highlighted
                        ? "bg-dyvox-brand text-white hover:bg-violet-600"
                        : "glass text-dyvox-text hover:border-dyvox-yellow/40"
                    }`}
                  >
                    {T("pricing_choose")}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <GlassCard strong className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/30 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-dyvox-text">
                  {T("pricing_estimator")}
                </h2>
                <p className="text-xs text-dyvox-muted">
                  {T("pricing_estimator_sub")}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-2xl sm:text-3xl font-extrabold text-dyvox-yellow tabular-nums">
                {formatConvertedPrice(customEur, currency, annual)} / mois
              </p>
              <p className="font-mono text-[11px] text-dyvox-muted">
                {formatConvertedPrice(customEur, "EUR", annual)} ·{" "}
                {formatConvertedPrice(customEur, "USD", annual)} ·{" "}
                {formatConvertedPrice(customEur, "XOF", annual)} ·{" "}
                {formatConvertedPrice(customEur, "JPY", annual)}
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/60 p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-dyvox-muted">{T("pricing_competitors")}</span>
                <strong className="text-dyvox-text tabular-nums">{competitors}</strong>
              </div>
              <input
                type="range"
                min={3}
                max={60}
                value={competitors}
                onChange={(e) => setCompetitors(Number(e.target.value))}
                aria-label={T("pricing_competitors")}
                className="w-full accent-violet-400"
              />
            </div>

            <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/60 p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-dyvox-muted">{T("pricing_sources")}</span>
                <strong className="text-dyvox-text tabular-nums">{sources}</strong>
              </div>
              <input
                type="range"
                min={10}
                max={250}
                step={5}
                value={sources}
                onChange={(e) => setSources(Number(e.target.value))}
                aria-label={T("pricing_sources")}
                className="w-full accent-violet-400"
              />
            </div>

            <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/60 p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-dyvox-muted">{T("pricing_members")}</span>
                <strong className="text-dyvox-text tabular-nums">{members}</strong>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={members}
                onChange={(e) => setMembers(Number(e.target.value))}
                aria-label={T("pricing_members")}
                className="w-full accent-violet-400"
              />
            </div>

            <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/60 p-4 space-y-2">
              <span className="block text-dyvox-muted">{T("pricing_frequency")}</span>
              <select
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value as "daily" | "twice_daily" | "hourly")
                }
                aria-label={T("pricing_frequency")}
                className="w-full h-9 rounded-xl border border-dyvox-border bg-dyvox-dark px-2.5 text-xs text-dyvox-text"
              >
                <option value="daily">{T("pricing_freq_daily")}</option>
                <option value="twice_daily">{T("pricing_freq_twice_daily")}</option>
                <option value="hourly">{T("pricing_freq_hourly")}</option>
              </select>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-dyvox-yellow flex-shrink-0" />
            <p className="text-sm text-dyvox-muted">
              {T("pricing_contact")}
            </p>
          </div>
          <a
            href={STUDIO_EXTERNAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-dyvox-yellow hover:underline whitespace-nowrap"
          >
            {T("pricing_contact_cta")}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </GlassCard>
    </div>
  );
}
