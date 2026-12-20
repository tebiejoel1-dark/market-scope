import type { SubscriptionPlanRow } from "@/components/pricing/pricing-currency-grid";
import { createServerSupabaseClient } from "./server";

// La lecture conserve les droits de la session. null distingue une indisponibilité
// du catalogue d'une réponse valide sans formule publiée.
export async function getPublishedPlans(): Promise<SubscriptionPlanRow[] | null> {
  try {
    const { data, error } = await createServerSupabaseClient()
      .from("subscription_plans")
      .select("id, code, name, description, max_competitors, max_sources, collection_frequency, max_ai_analyses_per_month, max_reports_per_month, max_members")
      .eq("is_active", true)
      .order("max_competitors", { ascending: true });
    return error ? null : data;
  } catch {
    return null;
  }
}
