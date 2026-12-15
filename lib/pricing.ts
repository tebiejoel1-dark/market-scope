export type CurrencyCode = "EUR" | "USD" | "XOF" | "JPY";

export interface CurrencyMeta {
  code: CurrencyCode;
  label: string;
  symbol: string;
  shortLabel: string;
  rateFromEur: number;
}

export const SUPPORTED_CURRENCIES: CurrencyMeta[] = [
  { code: "EUR", label: "Euro (EUR)", symbol: "€", shortLabel: "EUR €", rateFromEur: 1 },
  { code: "USD", label: "Dollar US (USD)", symbol: "$", shortLabel: "USD $", rateFromEur: 1.09 },
  { code: "XOF", label: "Franc CFA (FCFA)", symbol: "FCFA", shortLabel: "FCFA", rateFromEur: 655.96 },
  { code: "JPY", label: "Yen japonais (JPY)", symbol: "¥", shortLabel: "JPY ¥", rateFromEur: 164 },
];

export interface CommercialTier {
  id: string;
  code: string;
  name: string;
  tagline: string;
  monthlyEur: number;
  competitors: string;
  sources: string;
  frequency: string;
  highlights: string[];
  recommended?: boolean;
}

export const COMMERCIAL_TIERS: CommercialTier[] = [
  {
    id: "starter",
    code: "starter",
    name: "Essentiel",
    tagline: "Pour structurer la veille concurrentielle d'une équipe produit ou marketing.",
    monthlyEur: 49,
    competitors: "Jusqu'à 5 concurrents",
    sources: "25 pages surveillées",
    frequency: "Collecte quotidienne",
    highlights: [
      "Historique différentiel avant / après",
      "Alertes par criticité et e-mail",
      "Assistant basé sur vos sources",
    ],
  },
  {
    id: "pro",
    code: "pro",
    name: "Croissance",
    tagline: "Pour suivre activement tarifs, offres et lancements multi-marchés.",
    monthlyEur: 149,
    competitors: "Jusqu'à 20 concurrents",
    sources: "120 pages surveillées",
    frequency: "Collecte biquotidienne",
    recommended: true,
    highlights: [
      "Comparateur avancé & historique tarifaire",
      "Analyses structurées et rapports PDF/CSV",
      "Collaboration jusqu'à 10 membres",
    ],
  },
  {
    id: "enterprise",
    code: "enterprise",
    name: "Organisation",
    tagline: "Déploiement sur mesure pour directions stratégiques, grands groupes et agences.",
    monthlyEur: 390,
    competitors: "Concurrents illimités",
    sources: "Sources sur mesure",
    frequency: "Collecte horaire prioritaire",
    highlights: [
      "Espaces multi-entités & cloisonnement dédié",
      "Accompagnement business & paramétrage",
      "Devis ajusté selon vos volumes cibles",
    ],
  },
];

export function convertFromEur(amountEur: number, currency: CurrencyCode): number {
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === currency) || SUPPORTED_CURRENCIES[0];
  const raw = amountEur * meta.rateFromEur;
  if (currency === "XOF") {
    return Math.round(raw / 500) * 500;
  }
  if (currency === "JPY") {
    return Math.round(raw / 100) * 100;
  }
  return Math.round(raw);
}

export function formatConvertedPrice(
  amountEur: number,
  currency: CurrencyCode,
  annualDiscount = false
): string {
  const effectiveEur = annualDiscount ? amountEur * 0.8 : amountEur;
  const converted = convertFromEur(effectiveEur, currency);

  if (currency === "EUR") {
    return `${new Intl.NumberFormat("fr-FR").format(converted)} €`;
  }
  if (currency === "USD") {
    return `$${new Intl.NumberFormat("en-US").format(converted)}`;
  }
  if (currency === "XOF") {
    return `${new Intl.NumberFormat("fr-FR").format(converted)} FCFA`;
  }
  return `¥${new Intl.NumberFormat("ja-JP").format(converted)}`;
}

export function resolvePlanEurPrice(planCode: string, maxCompetitors: number, index: number): number {
  const code = (planCode || "").toLowerCase();
  if (code.includes("starter") || code.includes("essentiel") || code.includes("free")) {
    return code.includes("free") ? 0 : 49;
  }
  if (code.includes("pro") || code.includes("growth") || code.includes("croissance")) {
    return 149;
  }
  if (code.includes("ent") || code.includes("scale") || code.includes("custom") || maxCompetitors === -1) {
    return 390;
  }
  if (maxCompetitors <= 5) return 49;
  if (maxCompetitors <= 25) return 149;
  return index === 0 ? 49 : index === 1 ? 149 : 390;
}

export function calculateCustomQuoteEur(params: {
  competitors: number;
  sources: number;
  members: number;
  frequency: "daily" | "twice_daily" | "hourly";
}): number {
  const base = 39;
  const compCost = Math.max(1, params.competitors) * 4;
  const srcCost = Math.max(5, params.sources) * 0.65;
  const memberCost = Math.max(1, params.members) * 9;
  const freqMultiplier =
    params.frequency === "hourly" ? 1.45 : params.frequency === "twice_daily" ? 1.2 : 1;

  return Math.round((base + compCost + srcCost + memberCost) * freqMultiplier);
}
