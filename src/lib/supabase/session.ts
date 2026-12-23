import { createServerClient, type CookieOptions } from "@supabase/ssr";

import { getSupabasePublicConfig } from "@/lib/supabase/env";

export interface SessionCookie {
  name: string;
  value: string;
  options: CookieOptions;
}

export interface SessionResult {
  userId: string | null;
  /** Auth cookies that should be written onto the outgoing response. */
  cookies: SessionCookie[];
}

interface CookieRequest {
  cookies: { getAll(): { name: string; value: string }[] };
}

/**
 * Refreshes the Supabase auth session for a request (used by middleware).
 * When Supabase is not configured it returns an anonymous session and no
 * cookies — the application stays fully functional in Milestone 1.
 */
export async function updateSession(request: CookieRequest): Promise<{ sessionCookies: SessionResult }> {
  const config = getSupabasePublicConfig();
  if (!config) return { sessionCookies: { userId: null, cookies: [] } };

  const cookiesToSet: SessionCookie[] = [];

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookies) {
        cookies.forEach(({ name, value, options }) => {
          cookiesToSet.push({ name, value, options });
        });
      },
    },
  });

  // IMPORTANT: do not run code between createServerClient and getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { sessionCookies: { userId: user?.id ?? null, cookies: cookiesToSet } };
}
