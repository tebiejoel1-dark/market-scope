import { getPublishedPlans } from "@/lib/supabase/plans";
import { TarifsContent } from "./content";

export const dynamic = "force-dynamic";

export default async function TarifsPage() {
  return <TarifsContent plans={await getPublishedPlans()} />;
}
