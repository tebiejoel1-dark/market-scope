import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { processMonitoredSourceScan } from "@/lib/scrape-processor";

export const dynamic = "force-dynamic";

async function getWorkspaceId(supabase: any): Promise<string | null> {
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

  return membership?.workspace_id ?? null;
}

export async function POST(req: Request) {
  try {
    const supabase = createServerSupabaseClient();

    // ── Rate limiting : 10 scans / 15 min par IP ──
    const ip = getClientIp(req);
    const rate = checkRateLimit(`scan:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Trop de scans. Réessayez dans ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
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

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Requête de collecte invalide." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (
      body.source_id !== undefined &&
      (typeof body.source_id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          body.source_id
        ))
    ) {
      return NextResponse.json(
        { error: "Identifiant de source invalide." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    // ── Sécurité : forcer le workspace depuis la session, ignorer le body ──
    const workspaceId = await getWorkspaceId(supabase);
    if (!workspaceId) {
      return NextResponse.json(
        { error: "Workspace non identifié. Utilisateur non connecté." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    let sourcesQuery = supabase
      .from("monitored_sources")
      .select("id, competitor_id, url, page_type")
      .eq("workspace_id", workspaceId);

    if (body.source_id) {
      sourcesQuery = sourcesQuery.eq("id", body.source_id);
    } else {
      sourcesQuery = sourcesQuery.in("status", ["active", "pending"]);
    }

    const { data: sources, error: srcError } = await sourcesQuery;
    if (srcError) {
      return NextResponse.json(
        { error: "Impossible de charger les sources à scanner." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (!sources || sources.length === 0) {
      return NextResponse.json(
        {
          scanned: 0,
          changes: 0,
          results: [],
          message: "Aucune source à scanner.",
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const results = [];
    const BATCH_SIZE = 3;
    for (let i = 0; i < sources.length; i += BATCH_SIZE) {
      const batch = sources.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.all(
        batch.map((source) =>
          processMonitoredSourceScan(supabase, workspaceId, source).catch(() => ({
            source_id: source.id, url: source.url, status: "error", title: null,
            prices_found: 0, offers_found: 0, prices: [], offers: [], published_at: null,
            change_created: false, error: "Collecte interrompue. Vérifiez l’historique de cette source.",
          }))
        )
      );
      results.push(...batchResults);
    }

    const scanned = results.length;
    const changes = results.filter((r) => r.change_created).length;

    return NextResponse.json(
      {
        scanned,
        changes,
        results,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erreur inattendue lors du scan." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
