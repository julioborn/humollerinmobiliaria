import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/**
 * Anon client with no cookie access, for the public (unauthenticated) marketing pages.
 * Reading cookies() forces a page into fully dynamic rendering on every request; this
 * client lets those pages stay cacheable, relying on revalidatePath() in admin actions
 * to invalidate them when content actually changes.
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
}
