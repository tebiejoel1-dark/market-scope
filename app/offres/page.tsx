import Link from "next/link";
import { Tag, TrendingUp, TrendingDown, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { BRAND_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

type PlanRow = {
  id: string;
  name: string;
  description: string | null;
  max_competitors: number;
  max_sources: number;
};

export default async function OffresPage() {
  let activePlans: PlanRow[] = [];
  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("subscription_plans")
      .select("id, name, description, max_competitors, max_sources")
      .eq("is_active", true)
      .order("max_competitors", { ascending: true });
    activePlans = (data ?? []) as PlanRow[];
  } catch {
    activePlans = [];
  }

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
            Offres &amp; Veille Tarifaire
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            Suivez les offres commerciales et{" "}
            <span className="text-dyvox-yellow">promotions du marché</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {BRAND_NAME} observe en continu les pages tarifs de vos concurrents et structure chaque
            évolution de prix, formule ou promotion.
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-6 md:grid-cols-3">
          <MotionStaggerItem index={0}>
            <GlassCard className="p-6 space-y-3 h-full">
              <TrendingUp className="w-5 h-5 text-red-500" />
              <h2 className="text-base font-bold text-dyvox-text">Détection des hausses</h2>
              <p className="text-sm text-dyvox-muted leading-relaxed">
                Identifiez immédiatement lorsqu&apos;un concurrent revalorise ses paliers ou retire une
                offre d&apos;entrée de gamme.
              </p>
            </GlassCard>
          </MotionStaggerItem>
          <MotionStaggerItem index={1}>
            <GlassCard className="p-6 space-y-3 h-full">
              <TrendingDown className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-dyvox-text">Détection des baisses &amp; promos</h2>
              <p className="text-sm text-dyvox-muted leading-relaxed">
                Repérez les campagnes promotionnelles, remises saisonnières et ajustements agressifs
                avec preuve source horodatée.
              </p>
            </GlassCard>
          </MotionStaggerItem>
          <MotionStaggerItem index={2}>
            <GlassCard className="p-6 space-y-3 h-full">
              <Tag className="w-5 h-5 text-dyvox-yellow" />
              <h2 className="text-base font-bold text-dyvox-text">Historique &amp; Certitude</h2>
              <p className="text-sm text-dyvox-muted leading-relaxed">
                Lorsque le prix exact n&apos;est pas confirmé publiquement, la plateforme le signale
                explicitement sans inventer de montant.
              </p>
            </GlassCard>
          </MotionStaggerItem>
        </div>

        <MotionFadeIn>
          <GlassCard strong className="p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-dyvox-yellow">
                  <Sparkles className="w-3.5 h-3.5" />
                  Offres {BRAND_NAME} actives
                </span>
                <h2 className="text-2xl font-bold text-dyvox-text mt-1">
                  Formules d&apos;accès à la plateforme
                </h2>
              </div>
              <Link
                href="/tarifs"
                className="text-xs font-semibold text-dyvox-yellow hover:underline"
              >
                Voir le détail des quotas →
              </Link>
            </div>

            {activePlans.length === 0 ? (
              <p className="text-sm text-dyvox-muted">
                Aucune formule publique active n&apos;est encore référencée. Créez votre compte pour
                accéder directement à votre espace de veille.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {activePlans.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-dyvox-border bg-dyvox-darker/55 p-5 space-y-3"
                  >
                    <h3 className="text-base font-bold text-dyvox-text">{p.name}</h3>
                    <p className="text-xs text-dyvox-muted">
                      {p.description || "Espace de veille concurrentielle complet."}
                    </p>
                    <div className="pt-2 space-y-1.5 text-xs text-dyvox-text">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-dyvox-yellow" />
                        <span>
                          {p.max_competitors === -1 ? "Concurrents illimités" : `Jusqu'à ${p.max_competitors} concurrents`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-dyvox-yellow" />
                        <span>
                          {p.max_sources === -1 ? "Sources illimitées" : `Jusqu'à ${p.max_sources} sources`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-6 py-3 text-sm font-bold text-dyvox-ink hover:bg-[#EAB308] active:scale-[0.98] transition-all"
              >
                Ouvrir mon espace
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard/offers"
                className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
              >
                Accéder au suivi des offres (connecté)
              </Link>
            </div>
          </GlassCard>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
