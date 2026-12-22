import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BRAND_NAME } from "@/lib/config";
import "./dashboard.css";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/auth/login");
  }

  let workspaceName = BRAND_NAME;
  try {
    const { data: membership } = await supabase
      .from("workspace_members")
      .select("workspace_id, workspaces(name)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    const wsName = (membership as { workspaces?: { name?: string } | null } | null)
      ?.workspaces?.name;
    if (wsName) workspaceName = wsName;
  } catch {
    workspaceName = BRAND_NAME;
  }

  return <DashboardShell workspaceName={workspaceName}>{children}</DashboardShell>;
}
