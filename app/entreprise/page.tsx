import Link from "next/link";
import { ArrowUpRight, Building2, ShieldCheck, Eye, Layers, CheckCircle2, ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard, GlassImage } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { BRAND_NAME, STUDIO_EXTERNAL_URL, STUDIO_MEDIA } from "@/lib/config";

export const dynamic = "force-dynamic";

const COMMITMENTS = [
  {
    icon: Eye,
    title: "Traçabilité vers la source",
    desc: `Chaque information stratégique présentée dans ${BRAND_NAME} reste rattachée à sa page source et à sa date de détection.`,
  },
  {
    icon: ShieldCheck,
    title: "Distinction faits & interprétations",
    desc: "Les analyses séparent strictement les éléments observés des hypothèses et des pistes de recommandation.",
  },
  {
    icon: Layers,
    title: "Transparence en cas de donnée absente",
    desc: `Lorsqu'une source est inaccessible ou qu'une valeur tarifaire ne peut être confirmée, ${BRAND_NAME} le signale sans rien inventer.`,
  },
];

const QUALITY_POINTS = [
  "Protection et cloisonnement stricts des données propres à chaque entreprise",
  "Conservation de l'historique pour comparer l'évolution d'une offre dans le temps",
  "Filtrage du bruit technique et déduplication des passages successifs",
  "Interface soignée, lisible sur ordinateur, tablette et téléphone",
];

export default function EntreprisePage() {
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
            À propos de {BRAND_NAME}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            Transformer la veille en{" "}
            <span className="text-dyvox-yellow">avantage stratégique durable</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            {BRAND_NAME} offre aux entreprises une vision claire, fiable et immédiatement
            exploitable de leur environnement concurrentiel.
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-6 md:grid-cols-3">
          {COMMITMENTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <MotionStaggerItem key={item.title} index={idx}>
                <GlassCard className="p-6 space-y-3 h-full group">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-dyvox-text">{item.title}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed">{item.desc}</p>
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
                  Exigence produit {BRAND_NAME}
                </div>
                <h2 className="text-2xl font-bold text-dyvox-text">
                  Confiance, lisibilité et maîtrise décisionnelle
                </h2>
                <p className="text-sm text-dyvox-muted leading-relaxed">
                  Une plateforme de veille n&apos;a de valeur que si ses utilisateurs peuvent vérifier
                  chaque conclusion et agir rapidement. C&apos;est pourquoi chaque écran de {BRAND_NAME} met
                  l&apos;accent sur l&apos;origine des données et leur pertinence opérationnelle.
                </p>
              </div>

              <ul className="space-y-3">
                {QUALITY_POINTS.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 rounded-xl border border-dyvox-border bg-dyvox-darker/55 p-3.5 text-sm text-dyvox-text"
                  >
                    <CheckCircle2 className="w-4 h-4 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                    <span>{pt}</span>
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
            className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-6 py-3 text-sm font-bold text-dyvox-ink hover:bg-[#EAB308] active:scale-[0.98] transition-all"
          >
            Créer mon espace
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href={STUDIO_EXTERNAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
          >
            Portail Codorah
            <ArrowUpRight className="w-4 h-4 text-dyvox-yellow" />
          </a>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
