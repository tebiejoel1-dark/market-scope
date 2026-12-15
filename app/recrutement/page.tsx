import Link from "next/link";
import { Briefcase, Code2, Compass, ShieldCheck, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { BRAND_NAME, STUDIO_EXTERNAL_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

const POLES = [
  {
    icon: Code2,
    team: "Ingénierie & Collecte",
    focus: "Architectures web, moteurs de détection différentielle, fiabilité et sécurité applicative.",
  },
  {
    icon: Compass,
    team: "Produit & Expérience",
    focus: "Conception d'interfaces décisionnelles sobres, visualisation et parcours orientés clarté.",
  },
  {
    icon: ShieldCheck,
    team: "Intelligence Marché",
    focus: "Qualification des sources publiques, méthodes d'analyse structurée et contrôle qualité.",
  },
];

const PRINCIPLES = [
  "Rigueur factuelle : chaque information présentée repose sur une source vérifiable.",
  "Produit utile avant tout : concevoir des outils qui font gagner du temps aux équipes métier.",
  "Exigence technique et design sobre : performance et sécurité natives.",
];

export default function RecrutementPage() {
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
            Carrières &amp; Équipe {BRAND_NAME}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            Construisez l&apos;intelligence concurrentielle de{" "}
            <span className="text-dyvox-yellow">prochaine génération</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            Chez {BRAND_NAME}, nous développons une plateforme avec une culture d&apos;ingénierie
            exigeante et centrée sur la valeur apportée aux décideurs.
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-6 md:grid-cols-3">
          {POLES.map((pole, idx) => {
            const Icon = pole.icon;
            return (
              <MotionStaggerItem key={pole.team} index={idx}>
                <GlassCard className="p-6 space-y-3 h-full group">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-dyvox-text">{pole.team}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed">{pole.focus}</p>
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
                  Notre manière de travailler
                </div>
                <h2 className="text-2xl font-bold text-dyvox-text">
                  Une équipe focalisée sur la fiabilité et l&apos;impact
                </h2>
                <ul className="space-y-3">
                  {PRINCIPLES.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-dyvox-muted">
                      <CheckCircle2 className="w-4 h-4 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/55 p-6 space-y-4">
                <h3 className="text-lg font-bold text-dyvox-text">Candidatures spontanées</h3>
                <p className="text-sm text-dyvox-muted leading-relaxed">
                  Aucun poste public spécifique n&apos;est figé à cette heure, mais nous échangeons
                  toujours avec les profils passionnés par la veille stratégique, l&apos;ingénierie web
                  et l&apos;expérience produit.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={STUDIO_EXTERNAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-5 py-2.5 text-xs font-bold text-dyvox-ink hover:bg-[#EAB308] active:scale-[0.98] transition-all"
                  >
                    Portail Codorah
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    href="/produits"
                    className="glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
                  >
                    Voir la suite produit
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
