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
    .filter((l) => l.length >= 4);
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

function didPricesShiftSincePrevious(
  prevContent: string | null | undefined,
  currentPrices: ScrapeResult["prices"]
): boolean {
  if (!prevContent) return false;
  const prevPrices = extractPrices(prevContent);
  if (prevPrices.length === 0 && currentPrices.length === 0) return false;
  if (prevPrices.length !== currentPrices.length) return true;
  const prevSet = new Set(prevPrices.map((p) => `${p.amount}-${p.currency}`));
  return currentPrices.some((p) => !prevSet.has(`${p.amount}-${p.currency}`));
}

export async function processMonitoredSourceScan(
  supabase: any,
  workspaceId: string,
  source: SourceRecordInput
): Promise<ProcessedSourceResult> {
  const scrape = await scrapeUrl(source.url);

  const nextSourceStatus =
    scrape.status === "ok" || scrape.status === "partial"
      ? "active"
      : scrape.status === "blocked"
      ? "blocked"
      : "error";

  const { error: statusError } = await supabase
    .from("monitored_sources")
    .update({
      status: nextSourceStatus,
      last_status_message: scrape.errorMessage ?? null,
      last_checked_at: scrape.collectedAt,
    })
    .eq("workspace_id", workspaceId)
    .eq("id", source.id);

  // Lire le dernier snapshot valide/précédent avant d'insérer le nouveau
  const { data: prevSnapshots, error: historyError } = await supabase
    .from("source_snapshots")
    .select("content_hash, extracted_content, collection_status")
    .eq("monitored_source_id", source.id)
    .eq("workspace_id", workspaceId)
    .in("collection_status", ["ok", "partial"])
    .order("collected_at", { ascending: false })
    .limit(1);
  if (statusError || historyError) throw new Error("Suivi de la source indisponible.");
  const previousSnapshot = prevSnapshots?.[0] ?? null;

  const { error: snapError } = await supabase
    .from("source_snapshots")
    .insert({
      workspace_id: workspaceId,
      monitored_source_id: source.id,
      collected_at: scrape.collectedAt,
      published_at: scrape.publishedAt ?? null,
      extracted_content: scrape.cleanedText,
      content_hash: scrape.contentHash,
      collection_status: scrape.status,
      error_message: scrape.errorMessage,
    });

  if (snapError) {
    return {
      source_id: source.id,
      url: source.url,
      status: "error",
      title: scrape.title,
      prices_found: scrape.prices.length,
      offers_found: scrape.offers.length,
      prices: scrape.prices,
      offers: scrape.offers,
      published_at: scrape.publishedAt ?? null,
      change_created: false,
      error: "Impossible d'enregistrer la capture de cette source.",
    };
  }

  let changeCreated = false;
  const isFirstSnapshot = !previousSnapshot;
  const hashChanged =
    !isFirstSnapshot && previousSnapshot.content_hash !== scrape.contentHash;
  const canCreateChange =
    scrape.status !== "error" &&
    scrape.status !== "blocked" &&
    scrape.cleanedText.length > 0 &&
    (isFirstSnapshot || hashChanged);

  if (canCreateChange) {
    const category = detectCategory(
      `${scrape.title ?? ""}\n${scrape.cleanedText}`,
      scrape.prices,
      scrape.offers,
      source.page_type
    );
    const diff = computeDiffSummary(
      previousSnapshot?.extracted_content ?? null,
      scrape.cleanedText,
      scrape,
      category,
      isFirstSnapshot
    );

    // Éviter de créer du bruit si aucune ligne visible n'a changé par rapport au dernier snapshot
    if (diff.hasMeaningfulTextDelta) {
      const hasPriceDelta = didPricesShiftSincePrevious(
        previousSnapshot?.extracted_content ?? null,
        scrape.prices
      );
      const importance = detectImportance(
        category,
        hasPriceDelta,
        scrape.offers.length > 0,
        isFirstSnapshot
      );

      const fingerprint = `${source.id}-${category}-${scrape.contentHash.slice(0, 12)}`;
      const { data: existingDuplicate } = await supabase
        .from("change_events")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("fingerprint", fingerprint)
        .limit(1)
        .maybeSingle();

      const sourceUrlToStore = scrape.finalUrl || source.url;

      const { data: changeEvent, error: evtError } = existingDuplicate
        ? { data: null, error: null }
        : await supabase
            .from("change_events")
            .insert({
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
              source_url: sourceUrlToStore,
              is_read: false,
              is_saved: false,
              is_flagged_incorrect: false,
              incorrect_reason: null,
              personal_note: null,
            })
            .select()
            .single();

      if (evtError) throw new Error("Enregistrement du changement impossible.");
      if (changeEvent) {
        changeCreated = true;

        const analysis = buildAiAnalysis(
          changeEvent.id,
          workspaceId,
          scrape,
          category,
          diff,
          previousSnapshot
        );
        await supabase.from("ai_analyses").insert(analysis);

        if (
          category === "prix" ||
          category === "offre" ||
          importance === "critique" ||
          importance === "elevee"
        ) {
          await supabase.from("alerts").insert({
            workspace_id: workspaceId,
            competitor_id: source.competitor_id,
            change_event_id: changeEvent.id,
            category,
            title: `Alerte : ${changeEvent.title}`,
            message: diff.summary,
            importance,
            is_read: false,
            read_at: null,
            created_at: scrape.collectedAt,
          });
        }
      }

      // Toujours synchroniser les offres & historiques de prix lorsqu'un changement valide est observé
      if (scrape.offers.length > 0) {
        for (const offer of scrape.offers) {
          const offerName = (offer.name || "Formule détectée").trim();
          const { data: existingOffer } = await supabase
            .from("offer_records")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("competitor_id", source.competitor_id)
            .eq("offer_name", offerName)
            .order("last_observed_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          const priceAmount =
            typeof offer.priceAmount === "number"
              ? offer.priceAmount
              : scrape.prices.find((p) => p.raw === offer.price)?.amount ?? null;
          const currency =
            offer.currency ??
            scrape.prices.find((p) => p.raw === offer.price)?.currency ??
            null;
          const billingPeriod = offer.billingPeriod ?? null;
          const promoText = offer.promotionText ?? null;
          const features = Array.isArray(offer.features) ? offer.features : [];
          const certainty =
            priceAmount === null
              ? "indisponible"
              : scrape.status === "partial"
              ? "incertain"
              : "confirme";

          if (existingOffer) {
            const oldPrice =
              existingOffer.price_amount !== null
                ? Number(existingOffer.price_amount)
                : null;
            const priceChanged =
              oldPrice !== null && priceAmount !== null && oldPrice !== priceAmount;
            const promoChanged =
              promoText !== null && promoText !== existingOffer.promotion_text;
            const periodChanged =
              billingPeriod !== null &&
              existingOffer.billing_period !== null &&
              billingPeriod !== existingOffer.billing_period;

            if (priceChanged) {
              await supabase.from("offer_price_history").insert({
                workspace_id: workspaceId,
                offer_record_id: existingOffer.id,
                previous_price: oldPrice,
                new_price: priceAmount,
                currency,
                billing_period: billingPeriod,
                change_type: priceAmount! > oldPrice! ? "hausse_prix" : "baisse_prix",
                observed_at: scrape.collectedAt,
                source_url: sourceUrlToStore,
              });
            } else if (oldPrice === null && priceAmount !== null) {
              await supabase.from("offer_price_history").insert({
                workspace_id: workspaceId,
                offer_record_id: existingOffer.id,
                previous_price: null,
                new_price: priceAmount,
                currency,
                billing_period: billingPeriod,
                change_type: "creation",
                observed_at: scrape.collectedAt,
                source_url: sourceUrlToStore,
              });
            } else if (promoChanged || periodChanged) {
              await supabase.from("offer_price_history").insert({
                workspace_id: workspaceId,
                offer_record_id: existingOffer.id,
                previous_price: oldPrice,
                new_price: priceAmount,
                currency,
                billing_period: billingPeriod,
                change_type: promoChanged ? "promotion" : "modification_formule",
                observed_at: scrape.collectedAt,
                source_url: sourceUrlToStore,
              });
            }

            await supabase
              .from("offer_records")
              .update({
                price_amount: priceAmount,
                currency,
                billing_period: billingPeriod ?? existingOffer.billing_period ?? null,
                features: features.length > 0 ? features : existingOffer.features ?? [],
                promotion_text: promoText,
                commercial_terms: offer.raw ? offer.raw.slice(0, 200) : null,
                certainty,
                source_url: sourceUrlToStore,
                last_observed_at: scrape.collectedAt,
                updated_at: scrape.collectedAt,
              })
              .eq("id", existingOffer.id);
          } else {
            const { data: insertedOffer } = await supabase
              .from("offer_records")
              .insert({
                workspace_id: workspaceId,
                competitor_id: source.competitor_id,
                monitored_source_id: source.id,
                offer_name: offerName,
                price_amount: priceAmount,
                currency,
                billing_period: billingPeriod,
                features,
                limits_summary: null,
                promotion_text: promoText,
                commercial_terms: offer.raw ? offer.raw.slice(0, 200) : null,
                certainty,
                source_url: sourceUrlToStore,
                last_observed_at: scrape.collectedAt,
                created_at: scrape.collectedAt,
                updated_at: scrape.collectedAt,
              })
              .select("id")
              .single();

            if (insertedOffer && priceAmount !== null) {
              await supabase.from("offer_price_history").insert({
                workspace_id: workspaceId,
                offer_record_id: insertedOffer.id,
                previous_price: null,
                new_price: priceAmount,
                currency,
                billing_period: billingPeriod,
                change_type: "creation",
                observed_at: scrape.collectedAt,
                source_url: sourceUrlToStore,
              });
            }
          }
        }
      }
    }
  }

  return {
    source_id: source.id,
    url: source.url,
    status: scrape.status,
    title: scrape.title,
    prices_found: scrape.prices.length,
    offers_found: scrape.offers.length,
    prices: scrape.prices,
    offers: scrape.offers,
    published_at: scrape.publishedAt ?? null,
    change_created: changeCreated,
    error: scrape.errorMessage,
  };
}
