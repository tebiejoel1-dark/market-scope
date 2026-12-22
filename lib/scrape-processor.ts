import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  extractPrices,
  scrapeUrl,
  type ExtractedOffer,
  type ScrapeResult,
} from "@/lib/scraper";

export type ChangeCategory =
  | "prix"
  | "offre"
  | "fonctionnalite"
  | "produit"
  | "actualite"
  | "communication"
  | "page";

export type ChangeImportance = "faible" | "moyenne" | "elevee" | "critique";

export interface SourceRecordInput {
  id: string;
  competitor_id: string;
  url: string;
  page_type?: string | null;
}

export interface DiffSummaryResult {
  addedLines: string[];
  removedLines: string[];
  oldValue: string | null;
  newValue: string;
  title: string;
  summary: string;
  hasMeaningfulTextDelta: boolean;
}

export interface ProcessedSourceResult {
  source_id: string;
  url: string;
  status: ScrapeResult["status"];
  title: string | null;
  prices_found: number;
  offers_found: number;
  prices: ScrapeResult["prices"];
  offers: ScrapeResult["offers"];
  published_at: string | null;
  change_created: boolean;
  error: string | null;
}

function splitCleanLines(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 4 || /[€£$]/.test(l));
}

export function computeDiffSummary(
  oldText: string | null,
  newText: string,
  scrape: ScrapeResult,
  category: ChangeCategory,
  isFirstSnapshot: boolean
): DiffSummaryResult {
  const newLines = splitCleanLines(newText);
  const oldLines = splitCleanLines(oldText);
  const oldSet = new Set(oldLines);
  const newSet = new Set(newLines);

  const addedLines = newLines.filter((line) => !oldSet.has(line));
  const removedLines = oldLines.filter((line) => !newSet.has(line));
  const hasMeaningfulTextDelta =
    isFirstSnapshot || addedLines.length > 0 || removedLines.length > 0;

  const pageLabel = scrape.title || "Page surveillée";

  const oldValue =
    isFirstSnapshot
      ? null
      : removedLines.length > 0
      ? removedLines.slice(0, 6).join(" · ").slice(0, 450)
      : oldText
      ? oldText.slice(0, 300)
      : null;

  const offersPreview = scrape.offers
    .slice(0, 4)
    .map(
      (o) =>
        `${o.name || "Offre"} (${o.price || "prix non précisé"}${
          o.billingPeriod ? ` / ${o.billingPeriod}` : ""
        })`
    )
    .join(" · ");

  const newValue =
    !isFirstSnapshot && addedLines.length > 0
      ? addedLines.slice(0, 6).join(" · ").slice(0, 450)
      : offersPreview || scrape.cleanedText.slice(0, 400);

  let title = pageLabel;
  if (isFirstSnapshot) {
    title = `Capture initiale — ${pageLabel}`;
  } else if (category === "prix") {
    title = `Évolution tarifaire — ${pageLabel}`;
  } else if (category === "offre") {
    title = `Évolution d'offre — ${pageLabel}`;
  } else if (category === "produit" || category === "fonctionnalite") {
    title = `Mise à jour produit — ${pageLabel}`;
  } else if (category === "actualite" || category === "communication") {
    title = `Nouvelle publication — ${pageLabel}`;
  } else {
    title = `Mise à jour — ${pageLabel}`;
  }

  let summary = "";
  if (isFirstSnapshot) {
    const metrics: string[] = [];
    if (scrape.prices.length > 0) metrics.push(`${scrape.prices.length} tarif(s) relevé(s)`);
    if (scrape.offers.length > 0) metrics.push(`${scrape.offers.length} offre(s) identifiée(s)`);
    const metricsStr = metrics.length > 0 ? ` (${metrics.join(", ")})` : "";
    const excerpt = offersPreview || scrape.metaDescription || newLines.slice(0, 2).join(" · ") || scrape.cleanedText.slice(0, 220);
    summary = `Première capture enregistrée${metricsStr} : ${excerpt}`.slice(0, 320);
  } else {
    const deltaParts: string[] = [];
    if (addedLines.length > 0) deltaParts.push(`+${addedLines.length} ajout(s)`);
    if (removedLines.length > 0) deltaParts.push(`-${removedLines.length} retrait(s)`);
    const deltaHeader = deltaParts.length > 0 ? `Modification (${deltaParts.join(", ")})` : "Contenu mis à jour";
    const highlight =
      addedLines.slice(0, 2).join(" ; ") ||
      offersPreview ||
      removedLines.slice(0, 2).join(" ; ") ||
      scrape.cleanedText.slice(0, 200);
    summary = `${deltaHeader} : ${highlight}`.slice(0, 320);
  }

  return {
    addedLines,
    removedLines,
    oldValue,
    newValue: newValue || "Contenu capturé",
    title: title.slice(0, 200),
    summary: summary || "Modification détectée sur la page surveillée.",
    hasMeaningfulTextDelta,
  };
}

export function detectCategory(
  text: string,
  prices: ScrapeResult["prices"],
  offers: ExtractedOffer[],
  pageType?: string | null
): ChangeCategory {
  const lowered = text.toLowerCase();

  if (pageType === "tarifs" && (prices.length > 0 || offers.length > 0)) {
    return "prix";
  }
  if (pageType === "offres" && (offers.length > 0 || prices.length > 0)) {
    return "offre";
  }
  if (
    pageType === "blog" &&
    (lowered.includes("communiqu") ||
      lowered.includes("actualit") ||
      lowered.includes("article") ||
      lowered.includes("presse"))
  ) {
    return "actualite";
  }

  if (prices.length > 0) return "prix";
  if (offers.length > 0) return "offre";

  if (
    lowered.includes("fonctionnalit") ||
    lowered.includes("feature") ||
    lowered.includes("nouveau module") ||
    lowered.includes("intégration")
  ) {
    return "fonctionnalite";
  }
  if (
    lowered.includes("nouveau produit") ||
    lowered.includes("lancement") ||
    pageType === "produits"
  ) {
    return "produit";
  }
  if (
    lowered.includes("recrut") ||
    lowered.includes("carrière") ||
    lowered.includes("campagne") ||
    pageType === "recrutement"
  ) {
    return "communication";
  }
  if (
    lowered.includes("communiqu") ||
    lowered.includes("presse") ||
    lowered.includes("actualit") ||
    lowered.includes("partenariat") ||
    lowered.includes("levée de fonds")
  ) {
    return "actualite";
  }
  return "page";
}

export function detectImportance(
  category: ChangeCategory,
  hasActualPriceDelta: boolean,
  hasOffers: boolean,
  isFirstSnapshot: boolean
): ChangeImportance {
  if (category === "prix" && hasActualPriceDelta) return "critique";
  if ((category === "prix" || category === "offre") && (hasOffers || !isFirstSnapshot)) {
    return "elevee";
  }
  if (isFirstSnapshot || category === "produit" || category === "fonctionnalite") {
    return "moyenne";
  }
  return "faible";
}

function buildAiAnalysis(
  changeEventId: string,
  workspaceId: string,
  scrape: ScrapeResult,
  category: ChangeCategory,
  diff: DiffSummaryResult,
  previousSnapshot: any | null
) {
  const facts: string[] = [];
  const interpretations: string[] = [];
  const hypotheses: string[] = [];
  const recommendations: string[] = [];
  const segments: string[] = [];

  if (scrape.title) facts.push(`Titre de la page : ${scrape.title}`);
  if (scrape.publishedAt) {
    facts.push(
      `Date publiée sur la source : ${new Date(scrape.publishedAt).toLocaleDateString("fr-FR")}`
    );
  }
  if (scrape.prices.length > 0) {
    facts.push(
      `Tarifs relevés : ${scrape.prices
        .slice(0, 6)
        .map(
          (p) =>
            `${p.amount} ${p.currency}${p.billingPeriod ? ` (${p.billingPeriod})` : ""}`
        )
        .join(", ")}`
    );
  }
  if (scrape.offers.length > 0) {
    facts.push(
      `Offres identifiées : ${scrape.offers
        .slice(0, 4)
        .map(
          (o) =>
            `${o.name || "Formule"} — ${o.price || "non tarifée"}${
              o.promotionText ? ` [${o.promotionText}]` : ""
            }`
        )
        .join(" ; ")}`
    );
  }
  if (previousSnapshot && diff.addedLines.length > 0) {
    facts.push(`Nouveaux passages détectés : ${diff.addedLines.slice(0, 3).join(" · ")}`);
  } else if (scrape.metaDescription) {
    facts.push(`Description source : ${scrape.metaDescription}`);
  } else {
    facts.push(`Extrait observé : ${scrape.cleanedText.slice(0, 220)}…`);
  }

  if (category === "prix") {
    interpretations.push(
      previousSnapshot
        ? "Une évolution tarifaire ou structurelle sur la grille de prix a été constatée."
        : "Les repères tarifaires publics de cette source ont été indexés pour suivi différentiel."
    );
    recommendations.push(
      "Comparez ces tarifs et périodicités avec vos offres actuelles dans le Comparatif."
    );
    segments.push("Clients sensibles au prix", "Décideurs achats");
  } else if (category === "offre") {
    interpretations.push(
      "Une offre commerciale ou formule promotionnelle est mise en avant sur cette page."
    );
    recommendations.push(
      "Analysez les conditions, limites et avantages inclus par rapport à votre proposition."
    );
    segments.push("Prospects commerciaux", "Comptes en phase d'évaluation");
  } else if (category === "fonctionnalite" || category === "produit") {
    interpretations.push(
      "Le positionnement produit ou le périmètre fonctionnel présenté a évolué."
    );
    recommendations.push(
      "Évaluez si votre feuille de route ou argumentaire commercial doit adresser ce point."
    );
    segments.push("Utilisateurs produits", "Équipes techniques");
  } else {
    interpretations.push(
      previousSnapshot
        ? "Une modification du contenu public a été détectée par rapport à la capture précédente."
        : "Première capture de référence enregistrée pour détecter les prochaines évolutions."
    );
    recommendations.push(
      "Consultez le comparatif Avant/Après et la source d'origine pour valider l'impact stratégique."
    );
    segments.push("Veille générale");
  }

  if (previousSnapshot) {
    hypotheses.push(
      "Ce changement peut correspondre à un ajustement commercial, éditorial ou produit planifié par ce concurrent."
    );
  } else {
    hypotheses.push(
      "Il s'agit de la capture initiale ; les futurs passages mesureront précisément les variations par rapport à cette base."
    );
  }

  return {
    change_event_id: changeEventId,
    workspace_id: workspaceId,
    observed_facts: facts,
    interpretations,
    hypotheses,
    recommendations,
    target_segments: segments,
    source_urls: [scrape.finalUrl || scrape.url],
    source_event_ids: [changeEventId],
    model_info: "deterministic-rules-v2",
    user_feedback: null,
    feedback_note: null,
  };
}

interface Snapshot {
  id: string;
  collected_at: string;
  content_hash: string;
  extracted_content: string | null;
}

function didPricesShiftSincePrevious(previous: Snapshot | null, text: string) {
  if (!previous) return false;
  // Comparer les deux captures avec le même parseur (par exemple FCFA visible, XOF structuré).
  const keys = (input: string) => extractPrices(input).map(p =>
    [p.amount, p.currency, p.billingPeriod].join("-")
  );
  const before = new Set(keys(previous.extracted_content ?? ""));
  const after = keys(text);
  return before.size !== after.length || after.some(price => !before.has(price));
}

interface StoredOffer {
  id: string;
  offer_name: string;
  price_amount: number | null;
  currency: string | null;
  billing_period: string | null;
  promotion_text: string | null;
  features: string[];
  offer_price_history: { new_price: number | null; change_type: string; observed_at: string }[];
  last_observed_at: string;
}

async function syncOffers(
  supabase: SupabaseClient,
  workspaceId: string,
  source: SourceRecordInput,
  scrape: ScrapeResult
) {
  if (!scrape.offers.length) return;
  const { data } = await supabase.from("offer_records")
    .select("id, offer_name, price_amount, currency, billing_period, promotion_text, features, last_observed_at, offer_price_history(new_price, change_type, observed_at)")
    .eq("workspace_id", workspaceId)
    .eq("competitor_id", source.competitor_id)
    .eq("monitored_source_id", source.id)
    .order("observed_at", { referencedTable: "offer_price_history", ascending: false })
    .limit(1, { referencedTable: "offer_price_history" })
    .throwOnError();
  const existing: StoredOffer[] = data ?? [];
  const inserts = [];
  const updates = [];
  const history = [];
  const sourceUrl = scrape.finalUrl || source.url;
  for (const offer of scrape.offers) {
    const name = (offer.name || "Formule détectée").trim();
    const amount = offer.priceAmount ?? null;
    const currency = offer.currency ?? null;
    const period = offer.billingPeriod ?? null;
    const promo = offer.promotionText ?? null;
    const candidates = existing.filter(row => row.offer_name === name);
    const variants = candidates.filter(row => row.billing_period === period && row.currency === currency);
    // Ne pas fusionner deux formules homonymes ni écraser une offre saisie manuellement.
    const previous = variants.find(row => row.price_amount === amount) ??
      (variants.length === 1 ? variants[0] :
        candidates.length === 1 && scrape.offers.filter(o => o.name === name).length === 1
          ? candidates[0] : undefined);
    if (previous) existing.splice(existing.indexOf(previous), 1);

    const record = {
      id: previous?.id ?? randomUUID(),
      workspace_id: workspaceId,
      competitor_id: source.competitor_id,
      monitored_source_id: source.id,
      offer_name: name,
      price_amount: amount,
      currency,
      billing_period: period,
      features: offer.features?.length ? offer.features : previous?.features ?? [],
      promotion_text: promo,
      commercial_terms: offer.raw.slice(0, 200) || null,
      certainty: amount === null ? "indisponible" : scrape.status === "partial" ? "incertain" : "confirme",
      source_url: sourceUrl,
      last_observed_at: scrape.collectedAt,
      updated_at: scrape.collectedAt,
    };
    if (previous) updates.push(record);
    else inserts.push(record);

    const last = previous?.offer_price_history[0];
    const oldPrice = previous?.price_amount ?? null;
    let changeType: string | null = null;
    if (amount === null) continue;
    if (oldPrice === null || (!last && oldPrice === amount)) changeType = "creation";
    else if (previous?.currency !== currency || previous.billing_period !== period) changeType = "modification_formule";
    else if (oldPrice !== amount) changeType = amount > oldPrice ? "hausse_prix" : "baisse_prix";
    else if (previous.promotion_text !== promo) changeType = "promotion";
    if (!changeType) continue;
    // Une écriture de l'historique peut avoir réussi avant l'échec de la mise à jour.
    if (last && last.new_price === amount && last.change_type === changeType &&
        Date.parse(last.observed_at) > Date.parse(previous!.last_observed_at)) continue;
    history.push({
      workspace_id: workspaceId,
      offer_record_id: record.id,
      previous_price: changeType === "creation" ? null : oldPrice,
      new_price: amount,
      currency,
      billing_period: period,
      change_type: changeType,
      observed_at: scrape.collectedAt,
      source_url: sourceUrl,
    });
  }
  if (inserts.length) await supabase.from("offer_records").insert(inserts).throwOnError();
  if (history.length) await supabase.from("offer_price_history").insert(history).throwOnError();
  if (updates.length) await supabase.from("offer_records").upsert(updates).throwOnError();
}

async function recordChange(
  supabase: SupabaseClient,
  workspaceId: string,
  source: SourceRecordInput,
  scrape: ScrapeResult,
  previous: Snapshot | null
) {
  const category = detectCategory(
    `${scrape.title ?? ""}\n${scrape.cleanedText}`, scrape.prices, scrape.offers, source.page_type
  );
  const diff = computeDiffSummary(
    previous?.extracted_content ?? null, scrape.cleanedText, scrape, category, !previous
  );
  if (!diff.hasMeaningfulTextDelta) return false;
  const importance = detectImportance(
    category, didPricesShiftSincePrevious(previous, scrape.cleanedText), scrape.offers.length > 0, !previous
  );

  // Une baisse vers un prix déjà observé est un changement. Seule la même transition est un doublon.
  const fingerprint = [source.id, previous?.id ?? "initial", scrape.contentHash].join("-");
  const { data: existing } = await supabase.from("change_events")
    .select("id, detected_at, ai_analyses(id), alerts(id)")
    .eq("workspace_id", workspaceId)
    .eq("fingerprint", fingerprint)
    .maybeSingle()
    .throwOnError();
  const eventId = existing?.id ?? randomUUID();
  const observedAt = existing?.detected_at ?? scrape.collectedAt;
  if (!existing) {
    await supabase.from("change_events").insert({
      id: eventId,
      workspace_id: workspaceId,
      competitor_id: source.competitor_id,
      monitored_source_id: source.id,
      category,
      title: diff.title,
      summary: diff.summary,
      old_value: diff.oldValue,
      new_value: diff.newValue,
      importance,
      certainty: scrape.status === "partial" ? "incertain" : "confirme",
      fingerprint,
      detected_at: scrape.collectedAt,
      published_at: scrape.publishedAt ?? null,
      source_url: scrape.finalUrl || source.url,
    }).throwOnError();
  }

  // Après une interruption, ne compléter que les écritures absentes.
  if (!existing || (Array.isArray(existing.ai_analyses) ? !existing.ai_analyses.length : !existing.ai_analyses)) {
    const analysis = buildAiAnalysis(eventId, workspaceId, scrape, category, diff, previous);
    await supabase.from("ai_analyses").insert(analysis).throwOnError();
  }
  if (!existing?.alerts?.length && (category === "prix" || category === "offre" ||
      importance === "critique" || importance === "elevee")) {
    await supabase.from("alerts").insert({
      workspace_id: workspaceId,
      competitor_id: source.competitor_id,
      change_event_id: eventId,
      category,
      title: `Alerte : ${diff.title}`,
      message: diff.summary,
      importance,
      created_at: observedAt,
    }).throwOnError();
  }
  await syncOffers(supabase, workspaceId, source, { ...scrape, collectedAt: observedAt });
  return !existing;
}

async function scanSource(
  supabase: SupabaseClient,
  workspaceId: string,
  source: SourceRecordInput
): Promise<ProcessedSourceResult> {
  const scrape = await scrapeUrl(source.url);
  const result: ProcessedSourceResult = {
    source_id: source.id,
    url: source.url,
    status: scrape.status,
    title: scrape.title,
    prices_found: scrape.prices.length,
    offers_found: scrape.offers.length,
    prices: scrape.prices,
    offers: scrape.offers,
    published_at: scrape.publishedAt ?? null,
    change_created: false,
    error: scrape.errorMessage,
  };
  const valid = scrape.status === "ok" || scrape.status === "partial";
  try {
    const { data: previous } = await supabase.from("source_snapshots")
      .select("id, collected_at, content_hash, extracted_content")
      .eq("workspace_id", workspaceId)
      .eq("monitored_source_id", source.id)
      .in("collection_status", ["ok", "partial"])
      .order("collected_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .throwOnError();

    const changed = valid && !!scrape.cleanedText && previous?.content_hash !== scrape.contentHash;
    // Une capture incomplète ne doit pas masquer une variation au prochain passage.
    const snapshotId = randomUUID();
    await supabase.from("source_snapshots").insert({
      id: snapshotId,
      workspace_id: workspaceId,
      monitored_source_id: source.id,
      collected_at: scrape.collectedAt,
      published_at: scrape.publishedAt ?? null,
      extracted_content: scrape.cleanedText,
      content_hash: scrape.contentHash,
      collection_status: changed ? "error" : scrape.status,
      error_message: changed ? "Traitement de la capture non finalisé." : scrape.errorMessage,
    }).throwOnError();
    if (changed) {
      result.change_created = await recordChange(supabase, workspaceId, source, scrape, previous);
      await supabase.from("source_snapshots")
        .update({ collection_status: scrape.status, error_message: scrape.errorMessage })
        .eq("workspace_id", workspaceId).eq("id", snapshotId).throwOnError();
    } else if (valid && previous && scrape.offers.length) {
      // Renouveler la date des offres toujours présentes, sans réactiver les anciennes.
      await supabase.from("offer_records").update({ last_observed_at: scrape.collectedAt })
        .eq("workspace_id", workspaceId).eq("monitored_source_id", source.id)
        .eq("last_observed_at", previous.collected_at).throwOnError();
    }
  } catch {
    result.status = "error";
    result.error = "Enregistrement incomplet. Relancez la collecte de cette source.";
  }
  await supabase.from("monitored_sources").update({
    status: result.status === "ok" || result.status === "partial" ? "active" : result.status,
    last_status_message: result.error,
    last_checked_at: scrape.collectedAt,
  }).eq("workspace_id", workspaceId).eq("id", source.id).throwOnError();
  return result;
}

// Deux demandes simultanées dans le même processus partagent la collecte en cours.
const running = new Map<string, Promise<ProcessedSourceResult>>();

export function processMonitoredSourceScan(
  supabase: SupabaseClient,
  workspaceId: string,
  source: SourceRecordInput
): Promise<ProcessedSourceResult> {
  const key = `${workspaceId}:${source.id}`;
  const pending = running.get(key);
  if (pending) return pending;
  const scan = scanSource(supabase, workspaceId, source).finally(() => running.delete(key));
  running.set(key, scan);
  return scan;
}
