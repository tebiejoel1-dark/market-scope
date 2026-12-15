import { createBrowserClient } from "@supabase/ssr";

// Client côté navigateur (utilisé dans les Client Components)
export function createBrowserSupabaseClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Compatibilité : retourne le client browser
export function createClient() {
  return createBrowserSupabaseClient();
}

export { createBrowserClient };
