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

/**
 * POST /api/admin/documents
 * Multipart form: `metadata` (JSON) + `file` (PDF).
 * Every request is authorized server-side via requireAdminAction() → profiles.role.
 */
export async function POST(request: Request) {
  const guard = await requireAdminAction();
  if (!guard.ok) {
    const status = guard.error === "unavailable" ? 503 : guard.error === "unauthenticated" ? 401 : 403;
    return errorResponse(guard.error, status);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("invalid_input", 400, "invalid form data");
  }

  const metadataResult = parseMetadataField(form.get("metadata"));
  if (!metadataResult.ok) return errorResponse("invalid_input", 400, metadataResult.message);

  const file = form.get("file");
  if (!(file instanceof File)) return errorResponse("invalid_input", 400, "validation.file.required");

  const pdfResult = await readAndValidatePdf(file);
  if (!pdfResult.ok) return errorResponse("invalid_input", 400, pdfResult.message);

  const storedPath = buildStoragePath(metadataResult.metadata);
  const upload = await uploadPdfToBucket(STORAGE_BUCKET, storedPath, pdfResult.pdf);
  if (!upload.ok) return errorResponse("action_failed", 500, upload.message);

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    await removeStorageObject(STORAGE_BUCKET, storedPath);
    return errorResponse("unavailable", 503);
  }

  const { data, error } = await supabase
    .from("documents")
    .insert({
      ...toDocumentRow(metadataResult.metadata),
      file_path: storedPath,
      file_bucket: STORAGE_BUCKET,
      file_size_bytes: pdfResult.pdf.size,
      created_by: guard.userId,
    })
    .select("id")
    .single();

  if (error) {
    // Roll back the uploaded object so no orphan file remains.
    await removeStorageObject(STORAGE_BUCKET, storedPath);
    console.error("[admin] insert document failed:", error.message);
    return errorResponse("action_failed", 500, error.message);
  }

  return NextResponse.json({ ok: true, id: (data as { id: string }).id }, { status: 201 });
}
