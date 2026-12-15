import Link from "next/link";
import {
  Building2, Users, Globe, Clock, DollarSign, BarChart3,
  Brain, MessageCircle, Bell, FileText, Search, StickyNote, ArrowRight,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { MotionFadeIn, MotionHeroIn, MotionStaggerItem } from "@/components/ui/motion-primitives";

export const dynamic = "force-dynamic";

const CAPABILITIES = [
  {
    icon: Building2,
    title: "Espace de travail & Profil entreprise",
    desc: "Renseignez votre secteur, vos offres, vos marchés cibles et les sujets prioritaires pour contextualiser chaque analyse.",
  },
  {
    icon: Users,
    title: "Gestion structurée des concurrents",
    desc: "Classez vos concurrents par groupes (directs, indirects, prioritaires), définissez un niveau de priorité et ajoutez des notes internes.",
  },
  {
    icon: Globe,
    title: "Surveillance ciblée des pages web",
    desc: "Sélectionnez les pages stratégiques (tarifs, produits, offres, carrières, actualités) et visualisez l'état de chaque collecte.",
  },
  {
    icon: Clock,
    title: "Fil central & Historique différentiel",
    desc: "Consultez l'avant / après de chaque modification détectée avec filtrage par catégorie, importance, certitude et état de lecture.",
  },
  {
    icon: DollarSign,
    title: "Suivi des offres et évolutions tarifaires",
    desc: "Repérez les hausses, baisses, nouvelles formules et promotions en distinguant clairement les données confirmées ou indisponibles.",
  },
  {
    icon: Brain,
    title: "Analyses stratégiques structurées",
    desc: "Chaque changement important est décrypté en séparant faits observés, interprétations, hypothèses et pistes d'action.",
  },
  {
    icon: BarChart3,
    title: "Comparateur multi-concurrents",
    desc: "Sélectionnez plusieurs concurrents pour comparer leurs offres, tarifs, fonctionnalités et évolutions récentes côte à côte.",
  },
  {
    icon: Bell,
    title: "Alertes & Préférences de notification",
    desc: "Recevez les alertes critiques immédiatement ou en digest périodique selon vos catégories prioritaires.",
  },
  {
    icon: MessageCircle,
    title: "Assistant conversationnel de veille",
    desc: "Interrogez les données de votre espace en langage naturel et retrouvez systématiquement les sources citées.",
  },
  {
    icon: FileText,
    title: "Rapports de veille périodiques",
    desc: "Générez des synthèses structurées à la demande ou planifiées pour vos équipes et dirigeants.",
  },
  {
    icon: Search,
    title: "Déduplication & Contrôle qualité",
    desc: "Évitez la répétition d'un même changement sur plusieurs passages et signalez toute observation incorrecte.",
  },
  {
    icon: StickyNote,
    title: "Collaboration & Notes d'équipe",
    desc: "Centralisez vos remarques et suivez collectivement les mouvements importants du marché.",
  },
];

export default function FonctionnalitesPage() {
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
            Périmètre fonctionnel complet
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-dyvox-text">
            Chaque étape de la veille,{" "}
            <span className="text-dyvox-yellow">sans angle mort</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-dyvox-muted max-w-2xl mx-auto leading-relaxed">
            Découvrez l&apos;ensemble des outils mis à disposition pour collecter, comprendre et
            exploiter les mouvements de votre marché.
          </p>
        </MotionHeroIn>
      </section>

      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <MotionStaggerItem key={cap.title} index={idx}>
                <GlassCard className="p-6 space-y-3 h-full group">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/25 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-dyvox-text">{cap.title}</h2>
                  <p className="text-sm text-dyvox-muted leading-relaxed">{cap.desc}</p>
                </GlassCard>
              </MotionStaggerItem>
            );
          })}
        </div>

        <MotionFadeIn className="text-center">
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-dyvox-brand px-7 py-3.5 text-sm font-bold text-dyvox-ink hover:bg-[#EAB308] active:scale-[0.98] transition-all shadow-dyvox-glow"
          >
            Tester sur mon marché
            <ArrowRight className="w-4 h-4" />
          </Link>
        </MotionFadeIn>
      </section>
    </PublicShell>
  );
}
