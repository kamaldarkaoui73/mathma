import "server-only";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AdminGuardResult =
  | { ok: true; userId: string }
  | { ok: false; error: "unavailable" | "unauthenticated" | "forbidden" };

/**
 * Guard for every admin server action / route handler.
 *
 * Authorization is decided by `requireAdmin()` → `checkAdmin()`, which reads
 * the protected `public.profiles.role` column. `user_metadata` is never
 * consulted for authorization.
 */
export async function requireAdminAction(): Promise<AdminGuardResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };
  try {
    const admin = await requireAdmin();
    return { ok: true, userId: admin.userId };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "UNAUTHENTICATED") return { ok: false, error: "unauthenticated" };
    if (message === "FORBIDDEN") return { ok: false, error: "forbidden" };
    return { ok: false, error: "unavailable" };
  }
}

/** Revalidate admin + public routes after a content change. */
export function revalidateDocumentRoutes(): void {
  revalidatePath("/ar/admin", "layout");
  revalidatePath("/fr/admin", "layout");
  revalidatePath("/ar/student");
  revalidatePath("/fr/student");
  revalidatePath("/ar/teacher");
  revalidatePath("/fr/teacher");
  revalidatePath("/ar");
  revalidatePath("/fr");
}
