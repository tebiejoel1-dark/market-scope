import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { professionalEmailSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";

const apiLoginSchema = z.object({
  email: professionalEmailSchema,
  password: z.string().min(1, "Le mot de passe est requis."),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`login:ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Trop de tentatives de connexion depuis cette adresse. Réessayez dans ${ipLimit.retryAfterSeconds} secondes.`,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(ipLimit.retryAfterSeconds),
          },
        }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = apiLoginSchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Identifiants invalides.";
      return NextResponse.json(
        { error: firstError, issues: parsed.error.flatten().fieldErrors },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const accountKey = `login:account:${ip}:${email}`;
    const accountLimit = checkRateLimit(accountKey, 5, 15 * 60 * 1000);

    if (!accountLimit.allowed) {
      return NextResponse.json(
        {
          error: `Nombre maximal de tentatives atteint pour ce compte. Veuillez patienter ${Math.ceil(accountLimit.retryAfterSeconds / 60)} minute(s).`,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(accountLimit.retryAfterSeconds),
          },
        }
      );
    }

    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        {
          error: "Identifiant ou mot de passe incorrect.",
        },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Auto-réparation silencieuse : si le compte connecté n'a pas encore d'espace rattaché, l'initialiser
    try {
      const { data: membership } = await supabaseAdmin
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", data.user.id)
        .limit(1)
        .maybeSingle();

      if (!membership?.workspace_id) {
        const meta = (data.user.user_metadata || {}) as Record<string, unknown>;
        const companyName =
          typeof meta.company_name === "string" && meta.company_name.trim().length >= 2
            ? meta.company_name.trim()
            : "Mon espace de veille";
        const websiteUrl =
          typeof meta.website_url === "string" ? meta.website_url : null;
        const sector = typeof meta.sector === "string" ? meta.sector : null;

        const { data: ws } = await supabaseAdmin
          .from("workspaces")
          .insert({ name: companyName })
          .select("id")
          .single();

        if (ws?.id) {
          await supabaseAdmin.from("workspace_members").insert({
            workspace_id: ws.id,
            user_id: data.user.id,
            role: "admin",
          });
          await supabaseAdmin.from("company_profiles").insert({
            workspace_id: ws.id,
            company_name: companyName,
            website_url: websiteUrl,
            sector,
          });
        }
      }
    } catch {
      // Ne pas bloquer la connexion si la vérification d'espace échoue
    }

    resetRateLimit(accountKey);

    return NextResponse.json(
      { success: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Impossible de finaliser la connexion pour le moment." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
