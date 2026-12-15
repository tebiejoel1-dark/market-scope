"use client";

import { useEffect, useState } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import {
  PricingCurrencyGrid,
  type SubscriptionPlanRow,
} from "@/components/pricing/pricing-currency-grid";
import { MotionHeroIn } from "@/components/ui/motion-primitives";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { useLanguage, t, type Language } from "@/lib/language-provider";

export const dynamic = "force-dynamic";

export default function TarifsPage() {
  const { language } = useLanguage();
  const T = (key: string, ...args: any[]): string => {
    return t(language, key, ...args).replace(/{brand}/g, "MarketScope");
  };

  const [plans, setPlans] = useState<SubscriptionPlanRow[]>([]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const supabase = createBrowserSupabaseClient();
        const { data } = await supabase
          .from("subscription_plans")
          .select(
            "id, code, name, description, max_competitors, max_sources, collection_frequency, max_ai_analyses_per_month, max_reports_per_month, max_members"
          )
          .eq("is_active", true)
          .order("max_competitors", { ascending: true });

        setPlans((data ?? []) as SubscriptionPlanRow[]);
      } catch {
        setPlans([]);
      }
    };
    fetchPlans();
  }, []);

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
        <MotionHeroIn className="relative z-10 max-w-4xl mx-auto text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-dyvox-yellow">
            {T("pricing_title")}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            {T("pricing_h1")}{" "}
            <span className="text-dyvox-yellow">{T("pricing_highlight")}</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {T("pricing_sub")}
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <PricingCurrencyGrid plans={plans} language={language} />
      </section>
    </PublicShell>
  );
}
