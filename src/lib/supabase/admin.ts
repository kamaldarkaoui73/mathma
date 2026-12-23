import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { requireSupabasePublicConfig } from "./env";

/**
 * Privileged Supabase client using the service-role key.
 *
 * SECURITY:
 *  - `server-only` makes any accidental client import a build error.
 *  - The key is read from a non-public env var (never NEXT_PUBLIC_*).
 *  - Use ONLY in Server Actions / Route Handlers AFTER verifying that the
 *    caller is an administrator (see `requireAdmin` in `src/lib/auth/admin.ts`).
 */
export function createAdminClient() {
  const { url } = requireSupabasePublicConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set. Admin operations are unavailable.");
  }
  return createSupabaseClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
