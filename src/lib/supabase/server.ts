import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { requireSupabasePublicConfig } from "./env";

/**
 * Server-side Supabase client bound to the current request cookies.
 * Use in Server Components, Server Actions and Route Handlers.
 * Authorization is enforced by RLS using the signed-in user's JWT.
 */
export async function createClient() {
  const { url, anonKey } = requireSupabasePublicConfig();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component where cookies cannot be set.
          // Session refresh is handled by the middleware instead.
        }
      },
    },
  });
}
