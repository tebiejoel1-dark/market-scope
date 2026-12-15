import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { signupSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`signup:ip:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Trop de créations de compte récentes. Réessayez dans ${Math.ceil(rate.retryAfterSeconds / 60)} minute(s).`,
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
    const normalizedEmail = email.toLowerCase();

    const supabase = createServerSupabaseClient();
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          company_name,
          website_url,
          sector: sector || null,
        },
      },
    });

    if (authError) {
      return NextResponse.json(
        {
          error: authError.message.toLowerCase().includes("already registered")
            ? "Un compte existe déjà avec cette adresse e-mail professionnelle."
            : "Échec de la création du compte. Veuillez vérifier vos informations.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const user = authData?.user;
    if (!user) {
      return NextResponse.json(
        { error: "Impossible de finaliser la création du compte." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Si Supabase retourne un utilisateur existant sans identité nouvelle
    if (Array.isArray(user.identities) && user.identities.length === 0) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cette adresse e-mail professionnelle." },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Créer le workspace, le rattachement et le profil entreprise
    const { data: workspace, error: wsError } = await supabaseAdmin
      .from("workspaces")
      .insert({ name: company_name })
      .select("id")
      .single();

    if (wsError || !workspace) {
      return NextResponse.json(
        { error: "Impossible de créer l'espace de travail." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { error: memberError } = await supabaseAdmin
      .from("workspace_members")
      .insert({
        workspace_id: workspace.id,
        user_id: user.id,
        role: "admin",
      });

    if (memberError) {
      return NextResponse.json(
        { error: "Impossible d'associer l'utilisateur à l'espace." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { error: profileError } = await supabaseAdmin
      .from("company_profiles")
      .insert({
        workspace_id: workspace.id,
        company_name,
        website_url,
        sector: sector || null,
      });

    if (profileError) {
      return NextResponse.json(
        { error: "Impossible de créer le profil entreprise." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        success: true,
        workspace_id: workspace.id,
        requires_email_confirmation: !authData.session,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erreur inattendue lors de l'inscription." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
