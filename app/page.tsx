import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { HomeLandingClient } from "@/components/landing/home-landing-client";

export const dynamic = "force-dynamic";

export default async function RootPage() {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  } catch (err: any) {
    // Next.js redirect() lance une erreur spéciale qu'il faut laisser remonter
    if (err?.digest && String(err.digest).startsWith("NEXT_REDIRECT")) {
      throw err;
    }
  }

  return <HomeLandingClient />;
}
