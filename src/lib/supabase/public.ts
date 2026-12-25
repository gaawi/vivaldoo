import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Read-only client for public data (RLS limits it to publishable rows).
// It does not touch cookies, so pages that use it can still be cached.
export function createPublicClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
