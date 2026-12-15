import Link from "next/link";
import { Globe, Layers, BarChart3, Bell, MessageCircle, FileText, ArrowRight, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard, GlassImage } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { BRAND_NAME, STUDIO_MEDIA } from "@/lib/config";

export const dynamic = "force-dynamic";

const MODULES = [
  {
    code: "Module 01",
    title: "Radar — Surveillance continue",
    desc: "Suivez automatiquement les pages clés de vos concurrents : tarifs, produits, offres commerciales, carrières et actualités.",
    icon: Globe,
    highlights: [
      "Historique horodaté des captures et empreintes de page",
      "Comparaison avant / après lisible en un coup d'œil",
      "Signalement transparent des pages bloquées ou inaccessibles",
    ],
  },
  {
    code: "Module 02",
    title: "Insights — Analyse & Comparatif",
    desc: "Transformez chaque changement brut en fiche structurée distinguant faits observés, interprétations et pistes d'action.",
    icon: BarChart3,
    highlights: [
      "Comparateur côte à côte multi-concurrents",
      "Suivi historique des hausses et baisses tarifaires",
      "Traçabilité directe vers la source et la date d'observation",
    ],
  },
  {
    code: "Module 03",
    title: "Copilot — Alertes, Rapports & Assistant",
    desc: "Centralisez vos alertes par criticité, interrogez votre base de veille et exportez des rapports prêts à partager.",
    icon: MessageCircle,
    highlights: [
      "Assistant conversationnel appuyé uniquement sur vos données vérifiées",
      "Alertes filtrées par niveau d'impact et catégorie",
      "Rapports synthétiques à la demande, hebdomadaires ou mensuels",
    ],
  },
];

const AUDIENCES = [
  {
    role: "Responsable Marketing & Product Marketing",
    needs: "Suivre les lancements, ajuster les propositions de valeur et réagir vite aux mouvements tarifaires.",
    icon: Layers,
  },
  {
    role: "Responsable Produit",
    needs: "Repérer les nouvelles fonctionnalités ajoutées chez les concurrents et nourrir la feuille de route.",
    icon: FileText,
  },
  {
    role: "Dirigeant & Conseil stratégique",
    needs: "Disposer d'une vue stratégique consolidée par espace de travail avec des rapports exécutifs fiables.",
    icon: Bell,
  },
];

export default function ProduitsPage() {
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
            Suite Produit {BRAND_NAME}
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            {BRAND_NAME}, la plateforme conçue pour{" "}
            <span className="text-dyvox-yellow">exploiter votre veille</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            Consacrez moins de temps au relevé manuel et davantage à vos décisions commerciales,
            tarifaires et produit.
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
                  <h2 className="text-lg font-bold text-dyvox-text mb-2">{mod.title}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed mb-5">{mod.desc}</p>
                  <ul className="mt-auto space-y-2.5 pt-4 border-t border-dyvox-border">
                    {mod.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-dyvox-text">
                        <CheckCircle2 className="w-4 h-4 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                        <span>{h}</span>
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
          alt="Couverture analytique et suivi multi-marchés"
          caption={`${BRAND_NAME} — Collecte, comparatifs tarifaires et synthèse marché`}
          aspectClassName="aspect-[21/9]"
        />

        <div className="pt-2">
          <MotionFadeIn>
            <h2 className="text-2xl font-bold text-dyvox-text mb-6 text-center">
              Conçu pour les équipes orientées décision
            </h2>
          </MotionFadeIn>
          <div className="grid gap-5 md:grid-cols-3">
            {AUDIENCES.map((aud, idx) => {
              const Icon = aud.icon;
              return (
                <MotionStaggerItem key={aud.role} index={idx}>
                  <GlassCard className="p-6 space-y-3 h-full">
                    <Icon className="w-5 h-5 text-dyvox-yellow" />
                    <h3 className="text-base font-semibold text-dyvox-text">{aud.role}</h3>
                    <p className="text-sm text-dyvox-muted leading-relaxed">{aud.needs}</p>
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
                <h3 className="text-xl font-bold text-dyvox-text">Démarrez votre espace de veille</h3>
                <p className="text-sm text-dyvox-muted mt-1">
                  Configurez votre profil entreprise et vos premiers concurrents en quelques minutes.
                </p>
              </div>
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-6 py-3 text-sm font-bold text-dyvox-ink hover:bg-[#EAB308] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                Créer un espace
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </GlassCard>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
