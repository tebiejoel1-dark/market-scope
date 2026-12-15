import { supabaseAdmin } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { setupWorkspacePayloadSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    // ── Authentification obligatoire ──
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json(
        { error: "Session requise pour configurer un espace de travail." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    // ── Rate limiting ──
    const ip = getClientIp(req);
    const rate = checkRateLimit(`setup-ws:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return Response.json(
        {
          error: `Trop de requêtes. Réessayez dans ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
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
    const parsed = setupWorkspacePayloadSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Paramètres invalides pour la création de l'espace.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { company_name, website_url, sector } = parsed.data;
    const authenticatedUserId = user.id;

    // Éviter la duplication si l'espace existe déjà pour cet utilisateur
    const { data: existingMembership } = await supabaseAdmin
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", authenticatedUserId)
      .limit(1)
      .maybeSingle();

    if (existingMembership?.workspace_id) {
      // S'assurer également que company_profiles existe pour cet espace
      const { data: existingProfile } = await supabaseAdmin
        .from("company_profiles")
        .select("id")
        .eq("workspace_id", existingMembership.workspace_id)
        .limit(1)
        .maybeSingle();

      if (!existingProfile) {
        await supabaseAdmin.from("company_profiles").insert({
          workspace_id: existingMembership.workspace_id,
          company_name,
          website_url,
          sector: sector || null,
        });
      }

      return Response.json(
        {
          success: true,
          workspace_id: existingMembership.workspace_id,
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // 1. Créer l'espace de travail
    const { data: workspace, error: wsError } = await supabaseAdmin
      .from("workspaces")
      .insert({ name: company_name })
      .select("id")
      .single();

    if (wsError || !workspace) {
      return Response.json(
        { error: "Impossible de créer l'espace de travail." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    // 2. Ajouter l'utilisateur comme administrateur du workspace
    const { error: memberError } = await supabaseAdmin
      .from("workspace_members")
      .insert({
        workspace_id: workspace.id,
        user_id: authenticatedUserId,
        role: "admin",
      });

    if (memberError) {
      await supabaseAdmin.from("workspaces").delete().eq("id", workspace.id);
      return Response.json(
        { error: "Impossible d'associer votre compte à l'espace de travail." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    // 3. Créer le profil entreprise lié au workspace
    const { error: profileError } = await supabaseAdmin
      .from("company_profiles")
      .insert({
        workspace_id: workspace.id,
        company_name,
        website_url,
        sector: sector || null,
      });

    if (profileError) {
      await supabaseAdmin.from("workspaces").delete().eq("id", workspace.id);
      return Response.json(
        { error: "Impossible de créer le profil entreprise." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return Response.json(
      {
        success: true,
        workspace_id: workspace.id,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return Response.json(
      { error: "Erreur lors de la configuration de votre espace." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
