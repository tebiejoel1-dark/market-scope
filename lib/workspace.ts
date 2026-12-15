import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";

export async function getCurrentWorkspaceId() {
  const supabase = createBrowserSupabaseClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: membership, error: memberError } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (memberError || !membership) return null;
  return membership.workspace_id;
}

export async function getUserWorkspaces() {
  const supabase = createBrowserSupabaseClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return [];

  const { data: memberships } = await supabase
    .from("workspace_members")
    .select(`
      workspace_id,
      role,
      workspaces ( id, name, created_at )
    `)
    .eq("user_id", user.id);

  return (memberships ?? []).map((m: any) => ({
    id: m.workspace_id,
    name: m.workspaces?.name || "Workspace sans nom",
    role: m.role,
    created_at: m.workspaces?.created_at,
  }));
}

export function useSupabase() {
  const [supabase, setSupabase] = useState<ReturnType<typeof createBrowserClient> | null>(null);
  useEffect(() => {
    setSupabase(
      createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
    );
  }, []);
  return supabase;
}
