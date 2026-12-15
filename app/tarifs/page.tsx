import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PublicShell } from "@/components/layout/public-shell";
import {
  PricingCurrencyGrid,
  type SubscriptionPlanRow,
} from "@/components/pricing/pricing-currency-grid";
import { MotionHeroIn } from "@/components/ui/motion-primitives";
import { BRAND_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function TarifsPage() {
  let plans: SubscriptionPlanRow[] = [];

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("subscription_plans")
      .select(
        "id, code, name, description, max_competitors, max_sources, collection_frequency, max_ai_analyses_per_month, max_reports_per_month, max_members"
      )
      .eq("is_active", true)
      .order("max_competitors", { ascending: true });

    plans = (data ?? []) as SubscriptionPlanRow[];
  } catch {
    plans = [];
  }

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
            Formules &amp; Devis multi-devises
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            Des capacités adaptées à votre{" "}
            <span className="text-dyvox-yellow">rythme de veille</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            Comparez les formules actives {BRAND_NAME} et simulez votre devis en Euro, Dollar,
            FCFA ou Yen japonais.
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <PricingCurrencyGrid plans={plans} />
      </section>
    </PublicShell>
  );
}
