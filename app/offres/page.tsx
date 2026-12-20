import { getPublishedPlans } from "@/lib/supabase/plans";
import { OffresContent } from "./content";

export const dynamic = "force-dynamic";

export default async function OffresPage() {
  return <OffresContent activePlans={await getPublishedPlans()} />;
}
