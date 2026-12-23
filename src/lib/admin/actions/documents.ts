"use server";

import { revalidatePath } from "next/cache";

import { requireAdminAction } from "@/lib/admin/guard";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type DocumentActionResult =
  | { ok: true }
  | { ok: false; error: "unavailable" | "unauthenticated" | "forbidden" | "not_found" | "invalid_state" | "action_failed" };

function revalidateAll(): void {
  revalidatePath("/ar/admin", "layout");
  revalidatePath("/fr/admin", "layout");
  revalidatePath("/ar/student");
  revalidatePath("/fr/student");
  revalidatePath("/ar/teacher");
  revalidatePath("/fr/teacher");
}

/**
 * Publish or unpublish a document.
 * Publishing is blocked for paid documents (payments are not implemented in v1).
 */
export async function setDocumentStatus(
  id: string,
  status: "draft" | "published",
): Promise<DocumentActionResult> {
  if (status !== "draft" && status !== "published") return { ok: false, error: "invalid_state" };
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };

  const guard = await requireAdminAction();
  if (!guard.ok) return guard;

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "unavailable" };
  }

  const { data: existing, error: fetchError } = await supabase
    .from("documents")
    .select("id, is_free")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) return { ok: false, error: "action_failed" };
  if (!existing) return { ok: false, error: "not_found" };

  if (status === "published" && existing.is_free === false) {
    return { ok: false, error: "invalid_state" };
  }

  const { error } = await supabase.from("documents").update({ status }).eq("id", id);
  if (error) {
    console.error("[admin] setDocumentStatus failed:", error.message);
    return { ok: false, error: "action_failed" };
  }

  revalidateAll();
  return { ok: true };
}

/**
 * Deletes a document row and its private storage object.
 * Order: delete DB row first (so the file can no longer be referenced), then
 * the storage object. If storage deletion fails we report failure instead of
 * pretending everything succeeded; the orphaned object stays in the private
 * bucket and is not reachable publicly.
 */
export async function deleteDocument(id: string): Promise<DocumentActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };

  const guard = await requireAdminAction();
  if (!guard.ok) return guard;

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "unavailable" };
  }

  const { data: existing, error: fetchError } = await supabase
    .from("documents")
    .select("id, file_path, file_bucket, thumbnail_path")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) return { ok: false, error: "action_failed" };
  if (!existing) return { ok: false, error: "not_found" };

  const { error: deleteError } = await supabase.from("documents").delete().eq("id", id);
  if (deleteError) {
    console.error("[admin] deleteDocument row failed:", deleteError.message);
    return { ok: false, error: "action_failed" };
  }

  // Remove the storage file after the row is gone.
  const { error: storageError } = await supabase.storage
    .from(existing.file_bucket)
    .remove([existing.file_path]);

  if (storageError) {
    console.error("[admin] deleteDocument storage failed:", storageError.message);
    // Row is deleted; report failure so the admin knows the file may remain.
    revalidateAll();
    return { ok: false, error: "action_failed" };
  }

  if (existing.thumbnail_path) {
    await supabase.storage.from("thumbnails").remove([existing.thumbnail_path]);
  }

  revalidateAll();
  return { ok: true };
}
