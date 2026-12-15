import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { professionalEmailSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const inviteSchema = z.object({
  email: professionalEmailSchema,
  role: z.enum(["admin", "member"]).default("member"),
});

const patchRoleSchema = z.object({
  member_id: z.string().uuid(),
  role: z.enum(["admin", "member"]),
});

async function getCallerMembership() {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, membership: null };
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("id, workspace_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  return { user, membership };
}

export async function GET() {
  try {
    const { user, membership } = await getCallerMembership();
    if (!user || !membership) {
      return NextResponse.json(
        { error: "Session requise." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data: rows, error } = await supabaseAdmin
      .from("workspace_members")
      .select("id, user_id, role, created_at")
      .eq("workspace_id", membership.workspace_id)
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: "Impossible de charger les collaborateurs." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const enriched = await Promise.all(
      (rows ?? []).map(async (row) => {
        let email = "Collaborateur";
        try {
          const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(row.user_id);
          if (authUser?.user?.email) {
            email = authUser.user.email;
          }
        } catch {
          // fallback sans bloquer la liste
        }
        return {
          id: row.id,
          role: row.role,
          created_at: row.created_at,
          email,
          is_current_user: row.user_id === user.id,
        };
      })
    );

    return NextResponse.json(
      {
        current_role: membership.role,
        members: enriched,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erreur inattendue lors du chargement de l'équipe." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`invite:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Trop de requêtes d'invitation. Réessayez ultérieurement." },
        { status: 429, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { user, membership } = await getCallerMembership();
    if (!user || !membership) {
      return NextResponse.json(
        { error: "Session requise." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (membership.role !== "admin") {
      return NextResponse.json(
        { error: "Seuls les administrateurs peuvent inviter un collaborateur." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Paramètres invalides." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const role = parsed.data.role;

    // Vérifier si l'utilisateur existe déjà dans Supabase Auth
    let targetUserId: string | null = null;
    const { data: usersList } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const existing = (usersList?.users ?? []).find(
      (u) => u.email?.toLowerCase() === email
    );

    if (existing) {
      targetUserId = existing.id;
    } else {
      const { data: invited, error: inviteErr } = await supabaseAdmin.auth.admin.inviteUserByEmail(email);
      if (inviteErr || !invited?.user) {
        return NextResponse.json(
          { error: "Impossible d'envoyer l'invitation à cette adresse e-mail." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }
      targetUserId = invited.user.id;
    }

    // Vérifier qu'il n'est pas déjà membre du workspace
    const { data: alreadyMember } = await supabaseAdmin
      .from("workspace_members")
      .select("id")
      .eq("workspace_id", membership.workspace_id)
      .eq("user_id", targetUserId)
      .maybeSingle();

    if (alreadyMember) {
      return NextResponse.json(
        { error: "Ce collaborateur fait déjà partie de votre espace de travail." },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { error: insertErr } = await supabaseAdmin
      .from("workspace_members")
      .insert({
        workspace_id: membership.workspace_id,
        user_id: targetUserId,
        role,
      });

    if (insertErr) {
      return NextResponse.json(
        { error: "Impossible d'ajouter ce collaborateur à l'espace." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { success: true },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de l'ajout du collaborateur." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { user, membership } = await getCallerMembership();
    if (!user || !membership) {
      return NextResponse.json({ error: "Session requise." }, { status: 401 });
    }
    if (membership.role !== "admin") {
      return NextResponse.json({ error: "Droits administrateur requis." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const parsed = patchRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }

    if (parsed.data.member_id === membership.id && parsed.data.role !== "admin") {
      return NextResponse.json(
        { error: "Vous ne pouvez pas retirer vos propres droits d'administrateur." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("workspace_members")
      .update({ role: parsed.data.role })
      .eq("id", parsed.data.member_id)
      .eq("workspace_id", membership.workspace_id);

    if (error) {
      return NextResponse.json({ error: "Mise à jour impossible." }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Erreur lors de la mise à jour." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { user, membership } = await getCallerMembership();
    if (!user || !membership) {
      return NextResponse.json({ error: "Session requise." }, { status: 401 });
    }
    if (membership.role !== "admin") {
      return NextResponse.json({ error: "Droits administrateur requis." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const memberId = searchParams.get("id");
    if (!memberId || !z.string().uuid().safeParse(memberId).success) {
      return NextResponse.json({ error: "Identifiant membre invalide." }, { status: 400 });
    }

    if (memberId === membership.id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas supprimer votre propre accès." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("workspace_members")
      .delete()
      .eq("id", memberId)
      .eq("workspace_id", membership.workspace_id);

    if (error) {
      return NextResponse.json({ error: "Suppression impossible." }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Erreur lors de la suppression." }, { status: 500 });
  }
}
