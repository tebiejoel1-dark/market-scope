import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { processMonitoredSourceScan } from "@/lib/scrape-processor";

export const dynamic = "force-dynamic";

type PeriodParam = "7j" | "14j" | "30j";

function parsePeriodDays(raw: string | null): { period: PeriodParam; days: number } {
  if (raw === "14j") return { period: "14j", days: 14 };
  if (raw === "30j") return { period: "30j", days: 30 };
  return { period: "7j", days: 7 };
}

async function resolveWorkspaceContext() {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, workspaceId: null as string | null };
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  return {
    supabase,
    workspaceId: membership?.workspace_id ?? null,
  };
}

async function buildMarketNewsPayload(
  supabase: ReturnType<typeof createServerSupabaseClient>,
  workspaceId: string | null,
  periodParam: PeriodParam,
  days: number,
  categoryFilter: string | null
) {
  const now = new Date();
  const since = new Date(now.getTime() - (days - 1) * 86400000);
  since.setUTCHours(0, 0, 0, 0);
  const sinceIso = since.toISOString();

  if (!workspaceId) {
    return {
      authenticated: false,
      hasHistory: false,
      hasSignalsHistory: false,
      hasPricingCurve: false,
      hasProductCurve: false,
      hasNewsCurve: false,
      period: periodParam,
      lastUpdatedAt: now.toISOString(),
      activeSourcesCount: 0,
      competitorsCount: 0,
      series: [],
      events: [],
      priceHistory: [],
    };
  }

  const [compRes, srcRes, eventsRes, priceRes] = await Promise.all([
    supabase
      .from("competitors")
      .select("id, name, sector")
      .eq("workspace_id", workspaceId),
    supabase
      .from("monitored_sources")
      .select("id, status, last_checked_at")
      .eq("workspace_id", workspaceId),
    supabase
      .from("change_events")
      .select(
        "id, competitor_id, category, title, summary, importance, certainty, detected_at, source_url"
      )
      .eq("workspace_id", workspaceId)
      .gte("detected_at", sinceIso)
      .order("detected_at", { ascending: false }),
    supabase
      .from("offer_price_history")
      .select(
        "id, previous_price, new_price, currency, change_type, observed_at, source_url"
      )
      .eq("workspace_id", workspaceId)
      .gte("observed_at", sinceIso)
      .order("observed_at", { ascending: true }),
  ]);

  if (compRes.error || srcRes.error || eventsRes.error || priceRes.error) {
    throw new Error("Lecture des données de veille impossible.");
  }
  const competitors = compRes.data ?? [];
  const sources = srcRes.data ?? [];
  const rawEvents = eventsRes.data ?? [];
  const priceHistory = priceRes.data ?? [];

  const compMap: Record<string, { name: string; sector: string | null }> = {};
  for (const c of competitors) {
    compMap[c.id] = { name: c.name, sector: c.sector ?? null };
  }

  const filteredEvents =
    categoryFilter && categoryFilter !== "all"
      ? rawEvents.filter((ev: any) => ev.category === categoryFilter)
      : rawEvents;

  // Un scan peut enregistrer plusieurs lignes de prix pour un seul signal.
  const eventKeys = new Set(rawEvents.map(e => JSON.stringify([e.detected_at, e.source_url])));
  const standalonePrices = !categoryFilter || categoryFilter === "all" || categoryFilter === "prix"
    ? priceHistory.filter(h => !eventKeys.has(JSON.stringify([h.observed_at, h.source_url])))
    : [];
  const hasSignalsHistory = filteredEvents.length > 0;
  const hasPricingCurve =
    filteredEvents.some((e: any) => e.category === "prix" || e.category === "offre") ||
    standalonePrices.length > 0;
  const hasProductCurve = filteredEvents.some(
    (e: any) => e.category === "produit" || e.category === "fonctionnalite"
  );
  const hasNewsCurve = filteredEvents.some(
    (e: any) => e.category === "actualite" || e.category === "communication"
  );

  // Construire les points de courbe uniquement si un historique réel existe
  const series: Array<{
    dateIso: string;
    label: string;
    fullDate: string;
    totalSignals: number;
    pricingMoves: number;
    productMoves: number;
    marketNews: number;
  }> = [];

  if (hasSignalsHistory || standalonePrices.length > 0) {
    const today = new Date(now);
    today.setUTCHours(0, 0, 0, 0);

    for (let offset = days - 1; offset >= 0; offset--) {
      const day = new Date(today.getTime() - offset * 86400000);
      const isoKey = day.toISOString().slice(0, 10);
      const dayEvents = filteredEvents.filter(
        (ev: any) => ev.detected_at?.slice(0, 10) === isoKey
      );
      const dayPriceHist = standalonePrices.filter(
        (ph: any) => ph.observed_at?.slice(0, 10) === isoKey
      );

      series.push({
        dateIso: isoKey,
        label: day.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "UTC" }),
        fullDate: day.toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }),
        totalSignals: dayEvents.length,
        pricingMoves:
          dayEvents.filter((e: any) => e.category === "prix" || e.category === "offre")
            .length + dayPriceHist.length,
        productMoves: dayEvents.filter(
          (e: any) => e.category === "produit" || e.category === "fonctionnalite"
        ).length,
        marketNews: dayEvents.filter(
          (e: any) => e.category === "actualite" || e.category === "communication"
        ).length,
      });
    }
  }

  return {
    authenticated: true,
    hasHistory: hasSignalsHistory || standalonePrices.length > 0,
    hasSignalsHistory,
    hasPricingCurve,
    hasProductCurve,
    hasNewsCurve,
    period: periodParam,
    lastUpdatedAt: now.toISOString(),
    activeSourcesCount: sources.filter((s: any) => s.status === "active").length,
    competitorsCount: competitors.length,
    series,
    events: filteredEvents.slice(0, 30).map((ev: any) => ({
      id: ev.id,
      competitorName: compMap[ev.competitor_id]?.name || "Acteur suivi",
      sector: compMap[ev.competitor_id]?.sector || null,
      category: ev.category,
      title: ev.title,
      summary: ev.summary,
      importance: ev.importance,
      certainty: ev.certainty,
      detectedAt: ev.detected_at,
      sourceUrl: ev.source_url,
    })),
    priceHistory,
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const { period, days } = parsePeriodDays(searchParams.get("period"));
    const category = searchParams.get("category");

    const { supabase, workspaceId } = await resolveWorkspaceContext();
    const payload = await buildMarketNewsPayload(
      supabase,
      workspaceId,
      period,
      days,
      category
    );

    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Impossible de charger les actualités du marché." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(req: Request) {
  try {
    // ── Rate limiting : 10 requêtes / 15 min par IP ──
    const ip = getClientIp(req);
    const rate = checkRateLimit(`market-news-post:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Trop de requêtes. Réessayez dans ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).` },
        { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { period, days } = parsePeriodDays(body?.period ?? null);
    const category = typeof body?.category === "string" ? body.category : "all";

    const { supabase, workspaceId } = await resolveWorkspaceContext();
    if (!workspaceId) {
      return NextResponse.json(
        { error: "Session requise pour actualiser les sources surveillées." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    let warning: string | undefined;
    // Actualiser un lot raisonnable de sources actives si le mode scan est demandé
    if (body?.scan === true) {
      const { data: activeSources } = await supabase
        .from("monitored_sources")
        .select("id, competitor_id, url, page_type")
        .eq("workspace_id", workspaceId)
        .in("status", ["active", "pending"])
        .order("last_checked_at", { ascending: true, nullsFirst: true })
        .limit(4)
        .throwOnError();

      if (activeSources && activeSources.length > 0) {
        const results = await Promise.all(
          activeSources.map((source) =>
            processMonitoredSourceScan(supabase, workspaceId, source)
          )
        );
        if (results.some(r => r.status === "error" || r.status === "blocked")) {
          warning = "Certaines sources n’ont pas pu être actualisées. Consultez leur historique.";
        }
      }
    }

    const payload = await buildMarketNewsPayload(
      supabase,
      workspaceId,
      period,
      days,
      category
    );

    return NextResponse.json({ ...payload, warning }, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de l'actualisation des flux marché." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
