import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * Server-side authorization for administrator-only operations.
 *
 * This is the SINGLE place that decides whether the current request may run
 * admin actions. It must be called at the top of every admin Server Action and
 * every admin route handler — never trust client-side checks.
 *
 * The `profiles.role = 'admin'` column is protected by RLS so users cannot
 * promote themselves (see migration 0001).
 */
export type AdminCheck =
  | { ok: true; userId: string; email: string | null }
  | { ok: false; reason: "unauthenticated" | "forbidden" | "unavailable" };

export async function checkAdmin(): Promise<AdminCheck> {
  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, reason: "unavailable" };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return { ok: false, reason: "unauthenticated" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) return { ok: false, reason: "unavailable" };
  if (!profile || profile.role !== "admin") return { ok: false, reason: "forbidden" };

  return { ok: true, userId: user.id, email: user.email ?? null };
}

/** Throws unless the caller is an administrator. Use in Server Actions/Route Handlers. */
export async function requireAdmin(): Promise<{ userId: string; email: string | null }> {
  const result = await checkAdmin();
  if (!result.ok) {
    throw new Error(result.reason === "unauthenticated" ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
  return { userId: result.userId, email: result.email };
}
