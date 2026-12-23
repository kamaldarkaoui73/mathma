"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { adminLoginSchema, type AdminLoginValues } from "@/lib/validation/document";

export type AuthActionError =
  | "unavailable"
  | "invalid_input"
  | "invalid_credentials"
  | "forbidden"
  | "unexpected";

export type AuthActionResult = { ok: true } | { ok: false; error: AuthActionError };

/**
 * Server-side admin sign-in.
 *
 * Authorization is derived ONLY from the protected `public.profiles.role`
 * column (never from `auth.users.user_metadata`, which users can edit).
 * If the authenticated user is not an admin, the newly created session is
 * immediately signed out and `forbidden` is returned.
 */
export async function signInAdmin(values: AdminLoginValues): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };

  const parsed = adminLoginSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalid_input" };

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "unavailable" };
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (signInError) return { ok: false, error: "invalid_credentials" };

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) return { ok: false, error: "invalid_credentials" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    await supabase.auth.signOut();
    return { ok: false, error: "unexpected" };
  }

  if (!profile || profile.role !== "admin") {
    await supabase.auth.signOut();
    return { ok: false, error: "forbidden" };
  }

  return { ok: true };
}

/** Signs the current user out and clears the session cookies. */
export async function signOutAdmin(): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false };
  }
  const { error } = await supabase.auth.signOut();
  return { ok: !error };
}
