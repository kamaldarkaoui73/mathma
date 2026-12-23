import { NextResponse } from "next/server";

import { requireAdminAction } from "@/lib/admin/guard";
import {
  STORAGE_BUCKET,
  buildStoragePath,
  parseMetadataField,
  readAndValidatePdf,
  removeStorageObject,
  toDocumentRow,
  uploadPdfToBucket,
} from "@/lib/admin/document-handlers";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

function errorResponse(error: string, status: number, message?: string) {
  return NextResponse.json({ ok: false, error, message }, { status });
}

interface ExistingDoc {
  id: string;
  file_path: string;
  file_bucket: string;
}

async function loadExisting(id: string): Promise<ExistingDoc | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .select("id, file_path, file_bucket")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("[admin] load document failed:", error.message);
    return null;
  }
  return (data as ExistingDoc | null) ?? null;
}

/**
 * PATCH /api/admin/documents/[id]
 * Multipart: `metadata` (JSON) and optional replacement `file` (PDF).
 */
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireAdminAction();
  if (!guard.ok) {
    const status = guard.error === "unavailable" ? 503 : guard.error === "unauthenticated" ? 401 : 403;
    return errorResponse(guard.error, status);
  }

  const { id } = await context.params;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("invalid_input", 400, "invalid form data");
  }

  const metadataResult = parseMetadataField(form.get("metadata"));
  if (!metadataResult.ok) return errorResponse("invalid_input", 400, metadataResult.message);

  let existing: ExistingDoc | null;
  try {
    existing = await loadExisting(id);
  } catch {
    return errorResponse("unavailable", 503);
  }
  if (!existing) return errorResponse("not_found", 404);

  const file = form.get("file");
  const hasNewFile = file instanceof File && file.size > 0;

  let newPath: string | null = null;
  let newSize: number | null = null;
  let replacedBucket: string | null = null;

  if (hasNewFile && file instanceof File) {
    const pdfResult = await readAndValidatePdf(file);
    if (!pdfResult.ok) return errorResponse("invalid_input", 400, pdfResult.message);

    // Unique path per replacement so a second replacement never collides
    // with an existing object (and the old file can be removed only after
    // the DB update succeeds).
    newPath = buildStoragePath(metadataResult.metadata);
    const upload = await uploadPdfToBucket(STORAGE_BUCKET, newPath, pdfResult.pdf);
    if (!upload.ok) return errorResponse("action_failed", 500, upload.message);
    newSize = pdfResult.pdf.size;
    replacedBucket = existing.file_bucket;
  }

  const supabase = await createClient();
  const updatePayload: Record<string, unknown> = {
    ...toDocumentRow(metadataResult.metadata),
  };
  if (newPath) {
    updatePayload.file_path = newPath;
    updatePayload.file_bucket = STORAGE_BUCKET;
    updatePayload.file_size_bytes = newSize;
  }

  const { error } = await supabase.from("documents").update(updatePayload).eq("id", id);
  if (error) {
    if (newPath && replacedBucket) await removeStorageObject(STORAGE_BUCKET, newPath);
    console.error("[admin] update document failed:", error.message);
    return errorResponse("action_failed", 500, error.message);
  }

  // Remove the old object only after the DB update succeeded.
  if (newPath && replacedBucket && existing.file_path !== newPath) {
    await removeStorageObject(replacedBucket, existing.file_path);
  }

  return NextResponse.json({ ok: true, id });
}

/**
 * DELETE /api/admin/documents/[id]
 * Deletes the DB row first, then the private storage object.
 */
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireAdminAction();
  if (!guard.ok) {
    const status = guard.error === "unavailable" ? 503 : guard.error === "unauthenticated" ? 401 : 403;
    return errorResponse(guard.error, status);
  }

  const { id } = await context.params;
  let existing: ExistingDoc | null;
  try {
    existing = await loadExisting(id);
  } catch {
    return errorResponse("unavailable", 503);
  }
  if (!existing) return errorResponse("not_found", 404);

  const supabase = await createClient();
  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) {
    console.error("[admin] delete document failed:", error.message);
    return errorResponse("action_failed", 500, error.message);
  }

  const { error: storageError } = await supabase.storage.from(existing.file_bucket).remove([existing.file_path]);
  if (storageError) {
    console.error("[admin] delete storage failed:", storageError.message);
    return errorResponse("action_failed", 500, "document deleted but storage cleanup failed");
  }

  return NextResponse.json({ ok: true });
}
