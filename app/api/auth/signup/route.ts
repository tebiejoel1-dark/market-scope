import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { signupSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipRate = checkRateLimit(`signup:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          error: `Trop de créations de compte récentes. Réessayez dans ${Math.ceil(ipRate.retryAfterSeconds / 60)} minute(s).`,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(ipRate.retryAfterSeconds),
          },
        }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ||
        "Veuillez vérifier les champs du formulaire.";
      return NextResponse.json(
        {
          error: firstError,
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { company_name, website_url, sector, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const emailRate = checkRateLimit(`signup:email:${ip}:${normalizedEmail}`, 5, 15 * 60 * 1000);
    if (!emailRate.allowed) {
      return NextResponse.json(
        {
          error: `Trop de tentatives pour cette adresse e-mail. Réessayez dans ${Math.ceil(emailRate.retryAfterSeconds / 60)} minute(s).`,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(emailRate.retryAfterSeconds),
          },
        }
      );
    }

    // Créer l'utilisateur côté serveur avec confirmation immédiate (sans blocage e-mail)
    const { data: adminCreateData, error: adminCreateError } =
      await supabaseAdmin.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        user_metadata: {
          company_name,
          website_url: website_url || null,
          sector: sector || null,
          privacy_consent_accepted: true,
          privacy_consent_at: new Date().toISOString(),
        },
      });

    if (adminCreateError || !adminCreateData.user) {
      const rawMsg = (adminCreateError?.message || "").toLowerCase();
      const isDuplicate =
        rawMsg.includes("already") ||
        rawMsg.includes("exists") ||
        rawMsg.includes("registered") ||
        adminCreateError?.status === 422;

      return NextResponse.json(
        {
          error: isDuplicate
            ? "Un compte existe déjà avec cette adresse e-mail professionnelle. Connectez-vous pour accéder à votre espace."
            : "Échec de la création du compte. Veuillez vérifier vos informations et réessayer.",
        },
        { status: isDuplicate ? 409 : 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const newUser = adminCreateData.user;
    let createdWorkspaceId: string | null = null;

    const cleanupPartialAccount = async () => {
      try {
        if (createdWorkspaceId) {
          await supabaseAdmin.from("workspaces").delete().eq("id", createdWorkspaceId);
        }
        await supabaseAdmin.auth.admin.deleteUser(newUser.id);
      } catch {
        // Ignorer les erreurs de nettoyage
      }
    };

    // Initialiser le workspace, l'adhésion admin et le profil entreprise
    const { data: workspace, error: wsError } = await supabaseAdmin
      .from("workspaces")
      .insert({ name: company_name })
      .select("id")
      .single();

    if (wsError || !workspace) {
      await cleanupPartialAccount();
      return NextResponse.json(
        { error: "Impossible d'initialiser votre espace de travail. Veuillez réessayer." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }
    createdWorkspaceId = workspace.id;

    const { error: memberError } = await supabaseAdmin
      .from("workspace_members")
      .insert({
        workspace_id: workspace.id,
        user_id: newUser.id,
        role: "admin",
      });

    if (memberError) {
      await cleanupPartialAccount();
      return NextResponse.json(
        { error: "Impossible d'associer votre compte à l'espace de travail." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { error: profileError } = await supabaseAdmin
      .from("company_profiles")
      .insert({
        workspace_id: workspace.id,
        company_name,
        website_url: website_url || null,
        sector: sector || null,
      });

    if (profileError) {
      await cleanupPartialAccount();
      return NextResponse.json(
        { error: "Impossible d'enregistrer le profil de votre entreprise." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Établir immédiatement la session HTTP dans les cookies du navigateur
    const supabase = createServerSupabaseClient();
    const { data: signInData, error: signInError } =
      await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

    if (signInError || !signInData.session) {
      return NextResponse.json(
        {
          success: true,
          workspace_id: workspace.id,
          requires_email_confirmation: false,
          requires_manual_login: true,
        },
        { status: 201, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        success: true,
        workspace_id: workspace.id,
        requires_email_confirmation: false,
        requires_manual_login: false,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erreur inattendue lors de l'inscription. Veuillez réessayer." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
