import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const chatPayloadSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message requis.")
    .max(4000, "Le message est trop long (4 000 caractères max.)."),
  thread_id: z.string().uuid("Fil de discussion invalide.").optional(),
});

async function getWorkspaceContext(
  supabase: ReturnType<typeof createServerSupabaseClient>
): Promise<{ userId: string; workspaceId: string } | null> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership?.workspace_id) return null;
  return { userId: user.id, workspaceId: membership.workspace_id };
}

function formatDate(iso: string | null): string {
  if (!iso) return "date inconnue";
  try {
    return new Date(iso).toLocaleDateString("fr-FR");
  } catch {
    return iso;
  }
}

function buildAssistantAnswer(
  message: string,
  company: any | null,
  competitors: any[],
  recentChanges: any[],
  recentOffers: any[],
  recentAnalyses: any[],
  priceHistory: any[],
  alerts: any[],
  sourcesList: any[],
  snapshotsCount: number
): { answer: string; sources: Array<{ label: string; url: string }>; missingContext: boolean } {
  const lowered = message.toLowerCase();
  const sources: Array<{ label: string; url: string }> = [];

  for (const c of competitors) {
    if (c.website_url) sources.push({ label: c.name, url: c.website_url });
  }

  let answer = "";
  let missingContext = false;

  if (
    lowered.includes("bonjour") ||
    lowered.includes("salut") ||
    lowered.includes("hello") ||
    lowered.includes("aide") ||
    lowered.includes("que peux-tu")
  ) {
    answer =
      "Je suis votre assistant de veille concurrentielle. Je réponds uniquement à partir des informations collectées dans votre espace (" +
      `${competitors.length} concurrent(s), ${sourcesList.length} source(s), ${recentChanges.length} changement(s), ${snapshotsCount} capture(s)).\n\n` +
      "Exemples de questions :\n" +
      "• Quelles sont les principales nouveautés de mes concurrents ?\n" +
      "• Quel concurrent a modifié ses tarifs récemment ?\n" +
      "• Compare les offres et positionnements de mes concurrents.\n" +
      "• Quelles fonctionnalités ont été ajoutées ce mois-ci ?\n" +
      "• Quels sujets devrais-je examiner en priorité ?";
    return {
      answer,
      sources: sources.slice(0, 6),
      missingContext: competitors.length === 0 && recentChanges.length === 0,
    };
  }

  if (company) {
    answer += `Entreprise de référence : ${company.company_name} (${company.sector || "secteur non renseigné"}).\n`;
    if (company.website_url) {
      sources.push({ label: company.company_name, url: company.website_url });
    }
  }

  // Correspondance directe sur le nom d'un concurrent mentionné dans la question
  const matchedCompetitors = competitors.filter((c) => {
    const name = String(c.name || "").trim().toLowerCase();
    return name.length >= 2 && lowered.includes(name);
  });

  if (matchedCompetitors.length > 0) {
    for (const comp of matchedCompetitors) {
      const compSources = sourcesList.filter((s) => s.competitor_id === comp.id);
      const compChanges = recentChanges.filter((ch) => ch.competitor_id === comp.id);
      const compOffers = recentOffers.filter((o) => o.competitor_id === comp.id);
      answer += `\nFiche ${comp.name} (${comp.sector || "secteur n/a"} · priorité ${comp.priority || "moyenne"}) :\n`;
      answer += `- Sources suivies : ${compSources.length} (${compSources.filter((s) => s.status === "active").length} active(s)).\n`;
      if (compOffers.length > 0) {
        for (const o of compOffers.slice(0, 4)) {
          answer += `- Offre : ${o.offer_name} — ${o.price_amount ?? "non confirmé"} ${o.currency || ""} (${o.billing_period || "période non précisée"}).\n`;
          if (o.source_url) sources.push({ label: `${comp.name} · ${o.offer_name}`, url: o.source_url });
        }
      }
      if (compChanges.length > 0) {
        for (const ch of compChanges.slice(0, 4)) {
          answer += `- Signal [${ch.category}] : ${ch.title} (${formatDate(ch.detected_at)}).\n`;
          if (ch.source_url) sources.push({ label: comp.name, url: ch.source_url });
        }
      } else {
        missingContext = true;
        answer += `- Aucun changement encore collecté pour ${comp.name}.\n`;
      }
    }
  }

  // Changements récents / nouveautés / résumés
  if (
    lowered.includes("changement") ||
    lowered.includes("nouveaut") ||
    lowered.includes("dernier") ||
    lowered.includes("récent") ||
    lowered.includes("semaine") ||
    lowered.includes("mois") ||
    lowered.includes("résum") ||
    lowered.includes("évolution") ||
    lowered.includes("actualit")
  ) {
    if (recentChanges.length === 0) {
      missingContext = true;
      answer += "\nAucun changement n'a encore été détecté pour vos concurrents.";
    } else {
      answer += "\nPrincipaux changements détectés :\n";
      for (const c of recentChanges.slice(0, 6)) {
        const comp = competitors.find((x) => x.id === c.competitor_id);
        answer += `- [${comp?.name || "Concurrent"}] ${c.title || c.summary || "Événement"} (${c.importance || "moyenne"}) — détecté le ${formatDate(c.detected_at)}.\n`;
        if (c.source_url) sources.push({ label: comp?.name || "Source", url: c.source_url });
        else if (comp?.website_url) sources.push({ label: comp.name, url: comp.website_url });
      }
    }
  }

  // Fonctionnalités & produits ajoutés
  if (lowered.includes("fonctionnalit") || lowered.includes("produit")) {
    const featChanges = recentChanges.filter(
      (c) => c.category === "fonctionnalite" || c.category === "produit"
    );
    if (featChanges.length === 0) {
      missingContext = true;
      answer += "\nAucune évolution produit ou fonctionnalité n'a encore été relevée.";
    } else {
      answer += "\nNouveautés produits & fonctionnalités :\n";
      for (const c of featChanges.slice(0, 5)) {
        const comp = competitors.find((x) => x.id === c.competitor_id);
        answer += `- ${comp?.name || "Acteur"} : ${c.title} — ${c.summary}\n`;
        if (c.source_url) sources.push({ label: comp?.name || "Source produit", url: c.source_url });
      }
    }
  }

  // Prix / tarifs / hausses / baisses
  if (
    lowered.includes("prix") ||
    lowered.includes("tarif") ||
    lowered.includes("coût") ||
    lowered.includes("hausse") ||
    lowered.includes("baisse")
  ) {
    const priceChanges = recentChanges.filter((c) => c.category === "prix");
    if (priceChanges.length === 0 && recentOffers.length === 0 && priceHistory.length === 0) {
      missingContext = true;
      answer += "\nAucune information tarifaire vérifiée n'est encore disponible.";
    } else {
      answer += "\nMouvements et repères tarifaires :\n";
      for (const h of priceHistory.slice(0, 5)) {
        answer += `- Variation (${h.change_type}) : ${h.previous_price ?? "—"} → ${h.new_price ?? "—"} ${h.currency || ""} le ${formatDate(h.observed_at)}.\n`;
        if (h.source_url) sources.push({ label: "Source tarif", url: h.source_url });
      }
      for (const c of priceChanges.slice(0, 4)) {
        const comp = competitors.find((x) => x.id === c.competitor_id);
        answer += `- [${comp?.name || "Concurrent"}] ${c.title || c.summary} — ${formatDate(c.detected_at)}.\n`;
        if (c.source_url) sources.push({ label: comp?.name || "Source", url: c.source_url });
      }
      for (const o of recentOffers.slice(0, 5)) {
        const comp = competitors.find((x) => x.id === o.competitor_id);
        answer += `- ${comp?.name ? `${comp.name} · ` : ""}${o.offer_name} : ${o.price_amount ?? "non confirmé"} ${o.currency || ""} (${o.billing_period || "période non précisée"}) — observé le ${formatDate(o.last_observed_at)}.\n`;
        if (o.source_url) sources.push({ label: o.offer_name, url: o.source_url });
      }
    }
  }

  // Comparaison de concurrents / offres
  if (lowered.includes("compar") || lowered.includes("différence")) {
    if (competitors.length < 2) {
      missingContext = true;
      answer += "\nAu moins deux concurrents suivis sont nécessaires pour dresser une comparaison.";
    } else {
      answer += "\nComparaison synthétique des acteurs suivis :\n";
      for (const c of competitors.slice(0, 6)) {
        const compOffers = recentOffers.filter((o) => o.competitor_id === c.id);
        const latestOffer = compOffers[0];
        answer += `- ${c.name} (${c.sector || "secteur n/a"}, priorité ${c.priority}) : ${
          latestOffer
            ? `${latestOffer.offer_name} à ${latestOffer.price_amount ?? "?"} ${latestOffer.currency || ""}`
            : "aucune offre tarifaire collectée pour l'instant"
        }.\n`;
      }
    }
  }

  // Alertes / Priorités / recommandations / actions
  if (
    lowered.includes("priorit") ||
    lowered.includes("recommand") ||
    lowered.includes("action") ||
    lowered.includes("examiner") ||
    lowered.includes("avantage") ||
    lowered.includes("alerte") ||
    lowered.includes("critique")
  ) {
    const highPriorityChanges = recentChanges.filter(
      (c) => c.importance === "critique" || c.importance === "elevee"
    );
    if (highPriorityChanges.length === 0 && recentAnalyses.length === 0 && alerts.length === 0) {
      missingContext = true;
      answer += "\nAucune alerte critique ni analyse stratégique n'est encore enregistrée pour prioriser.";
    } else {
      answer += "\nSujets prioritaires & recommandations issues des analyses :\n";
      for (const al of alerts.slice(0, 4)) {
        answer += `- [Alerte ${al.importance || "moyenne"}] ${al.title}\n`;
      }
      for (const ch of highPriorityChanges.slice(0, 4)) {
        const comp = competitors.find((x) => x.id === ch.competitor_id);
        answer += `- [${String(ch.importance || "").toUpperCase()}] ${comp?.name || ""} : ${ch.title}\n`;
      }
      for (const a of recentAnalyses.slice(0, 4)) {
        const rec = (a.recommendations ?? [])[0];
        if (rec) answer += `- Piste d'action : ${rec}\n`;
      }
    }
  }

  // Sources / Collecte / Scraping
  if (lowered.includes("source") || lowered.includes("url") || lowered.includes("scan") || lowered.includes("collect")) {
    if (sourcesList.length === 0) {
      missingContext = true;
      answer += "\nAucune source web n'est encore configurée dans cet espace.";
    } else {
      answer += `\nÉtat des sources surveillées (${sourcesList.length}) :\n`;
      for (const s of sourcesList.slice(0, 6)) {
        const comp = competitors.find((x) => x.id === s.competitor_id);
        answer += `- ${comp?.name ? `${comp.name} · ` : ""}${s.url} [${s.status}] (${s.last_checked_at ? formatDate(s.last_checked_at) : "jamais scannée"}).\n`;
        if (s.url) sources.push({ label: comp?.name || "Source", url: s.url });
      }
    }
  }

  // Concurrents / marchés / segments
  if (
    (lowered.includes("concurrent") || lowered.includes("marché") || lowered.includes("segment")) &&
    matchedCompetitors.length === 0
  ) {
    if (competitors.length === 0) {
      missingContext = true;
      answer += "\nAucun concurrent n'est encore configuré dans votre espace.";
    } else {
      answer += `\nConcurrents suivis (${competitors.length}) :\n`;
      for (const c of competitors.slice(0, 10)) {
        answer += `- ${c.name}${c.sector ? " — " + c.sector : ""}${c.main_market ? " (" + c.main_market + ")" : ""} · priorité ${c.priority || "moyenne"}.\n`;
        if (c.website_url) sources.push({ label: c.name, url: c.website_url });
      }
    }
  }

  // Offres commerciales
  if (lowered.includes("offre") || lowered.includes("promo")) {
    if (recentOffers.length === 0) {
      missingContext = true;
      answer += "\nAucune offre commerciale n'a encore été enregistrée.";
    } else {
      answer += "\nOffres commerciales observées :\n";
      for (const o of recentOffers.slice(0, 6)) {
        const comp = competitors.find((x) => x.id === o.competitor_id);
        answer += `- ${comp?.name ? `${comp.name} · ` : ""}${o.offer_name} : ${o.price_amount ?? "non confirmé"} ${o.currency || ""} — ${o.promotion_text || "aucune promotion"} (${o.certainty}).\n`;
        if (o.source_url) sources.push({ label: o.offer_name, url: o.source_url });
      }
    }
  }

  const companyHeader = company
    ? `Entreprise de référence : ${company.company_name} (${company.sector || "secteur non renseigné"}).`
    : "";

  if (!answer || answer.trim() === companyHeader) {
    if (recentChanges.length === 0 && competitors.length === 0) {
      missingContext = true;
      answer +=
        "\nVotre espace ne contient pas encore assez de données collectées. Ajoutez des concurrents et lancez un scan de sources pour obtenir des synthèses sourcées.";
    } else {
      answer += `\nAperçu actuel de votre espace : ${competitors.length} concurrent(s), ${sourcesList.length} source(s), ${recentChanges.length} changement(s) et ${recentOffers.length} offre(s) identifiée(s). Posez une question précise sur un concurrent, ses tarifs, ses nouveautés ou les priorités du mois.`;
    }
  }

  const uniqueSources = sources
    .filter((s) => Boolean(s.url && /^https?:\/\//i.test(s.url)))
    .filter((s, i, self) => i === self.findIndex((t) => t.url === s.url && t.label === s.label))
    .slice(0, 8);

  return { answer: answer.trim(), sources: uniqueSources, missingContext };
}

export async function POST(req: Request) {
  try {
    const supabase = createServerSupabaseClient();

    // ── Rate limiting : 20 messages / 5 min par IP ──
    const ip = getClientIp(req);
    const rate = checkRateLimit(`chat:${ip}`, 20, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Trop de messages. Réessayez dans ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = chatPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Requête invalide." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { message } = parsed.data;

    // ── Sécurité : forcer le workspace depuis la session, ignorer le body ──
    const ctx = await getWorkspaceContext(supabase);
    if (!ctx) {
      return NextResponse.json(
        { error: "Workspace non identifié. Utilisateur non connecté." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
    const { workspaceId, userId } = ctx;

    // Récupérer ou créer un thread appartenant au workspace
    let threadId = parsed.data.thread_id;
    if (!threadId) {
      const { data: newThread, error: tErr } = await supabase
        .from("assistant_threads")
        .insert({
          workspace_id: workspaceId,
          user_id: userId,
          title: message.slice(0, 60),
        })
        .select("id")
        .single();
      if (tErr || !newThread) {
        return NextResponse.json(
          { error: "Impossible de créer le fil de discussion." },
          { status: 500, headers: { "Cache-Control": "no-store" } }
        );
      }
      threadId = newThread.id;
    } else {
      const { data: existing } = await supabase
        .from("assistant_threads")
        .select("id")
        .eq("id", threadId)
        .eq("workspace_id", workspaceId)
        .maybeSingle();
      if (!existing) {
        return NextResponse.json(
          { error: "Fil de discussion introuvable." },
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    await supabase.from("assistant_messages").insert({
      workspace_id: workspaceId,
      thread_id: threadId,
      role: "user",
      content: message,
      insufficient_data: false,
      cited_sources: [],
      created_at: new Date().toISOString(),
    }).throwOnError();

    const [
      companyRes,
      compRes,
      changeRes,
      offerRes,
      snapRes,
      analysisRes,
      priceHistRes,
      alertsRes,
      sourcesRes,
    ] = await Promise.all([
      supabase
        .from("company_profiles")
        .select("*")
        .eq("workspace_id", workspaceId)
        .maybeSingle(),
      supabase.from("competitors").select("*").eq("workspace_id", workspaceId),
      supabase
        .from("change_events")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("detected_at", { ascending: false })
        .limit(15),
      supabase
        .from("offer_records")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("last_observed_at", { ascending: false })
        .limit(15),
      supabase
        .from("source_snapshots")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", workspaceId),
      supabase
        .from("ai_analyses")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("offer_price_history")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("observed_at", { ascending: false })
        .limit(10),
      supabase
        .from("alerts")
        .select("id, title, category, importance, created_at")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("monitored_sources")
        .select("id, competitor_id, url, status, last_checked_at")
        .eq("workspace_id", workspaceId)
        .limit(20),
    ]);

    if ([companyRes, compRes, changeRes, offerRes, snapRes, analysisRes, priceHistRes, alertsRes, sourcesRes]
        .some(response => response.error)) {
      return NextResponse.json(
        { error: "Lecture des données de veille impossible. Réessayez dans un instant." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }
    const company = companyRes.data ?? null;
    const competitors: any[] = compRes.data ?? [];
    const recentChanges: any[] = changeRes.data ?? [];
    const recentOffers: any[] = offerRes.data ?? [];
    const recentAnalyses: any[] = analysisRes.data ?? [];
    const priceHistory: any[] = priceHistRes.data ?? [];
    const alerts: any[] = alertsRes.data ?? [];
    const sourcesList: any[] = sourcesRes.data ?? [];
    const snapshotsCount = snapRes.count ?? 0;

    const { answer, sources, missingContext } = buildAssistantAnswer(
      message,
      company,
      competitors,
      recentChanges,
      recentOffers,
      recentAnalyses,
      priceHistory,
      alerts,
      sourcesList,
      snapshotsCount
    );

    const insufficientData =
      missingContext ||
      (competitors.length === 0 &&
        recentChanges.length === 0 &&
        recentOffers.length === 0 &&
        !company);

    const { data: msgRes, error: msgError } = await supabase
      .from("assistant_messages")
      .insert({
        workspace_id: workspaceId,
        thread_id: threadId,
        role: "assistant",
        content: answer,
        insufficient_data: insufficientData,
        cited_sources: sources,
        created_at: new Date().toISOString(),
      })
      .select("id, created_at")
      .single();

    if (msgError || !msgRes) {
      return NextResponse.json(
        { error: "Impossible d'enregistrer la réponse." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    await supabase
      .from("assistant_threads")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", threadId);

    return NextResponse.json(
      {
        thread_id: threadId,
        message_id: msgRes.id,
        answer,
        insufficient_data: insufficientData,
        sources,
        created_at: msgRes.created_at,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erreur inattendue de l'assistant." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
