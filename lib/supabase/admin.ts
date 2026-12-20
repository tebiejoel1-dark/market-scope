import NodeWebSocket from "ws";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_SERVICE_ROLE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase admin environment variables");
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseKey, {
  realtime: { transport: globalThis.WebSocket ?? (NodeWebSocket as unknown as typeof WebSocket) },
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
