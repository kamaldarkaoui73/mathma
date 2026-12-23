import "server-only";

import { PDF_UPLOAD } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import {
  documentMetadataSchema,
  hasPdfSignature,
  validatePdfFile,
  type DocumentMetadataParsed,
} from "@/lib/validation/document";

export type HandlerErrorCode =
  | "unavailable"
  | "unauthenticated"
  | "forbidden"
  | "invalid_input"
  | "invalid_file"
  | "not_found"
  | "action_failed";

export type HandlerResult<T> = ({ ok: true } & T) | { ok: false; error: HandlerErrorCode; message?: string };

/** Validated PDF bytes ready to upload. */
export interface ValidatedPdf {
  bytes: Uint8Array;
  size: number;
  fileName: string;
}

export type PdfCheck = { ok: true; pdf: ValidatedPdf } | { ok: false; error: "invalid_input"; message: string };

/**
 * Server-side authority for PDF validation:
 * extension, MIME type, size (0 < size ≤ 20 MB) and the `%PDF-` magic bytes.
 */
export async function readAndValidatePdf(file: File): Promise<PdfCheck> {
  const basic = validatePdfFile({ name: file.name, type: file.type, size: file.size });
  if (!basic.ok) return { ok: false, error: "invalid_input", message: basic.reason };

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!hasPdfSignature(buffer)) {
    return { ok: false, error: "invalid_input", message: "validation.file.signature" };
  }
  return { ok: true, pdf: { bytes: buffer, size: buffer.byteLength, fileName: file.name } };
}

/** Parses the `metadata` JSON form field with the shared Zod schema. */
export function parseMetadataField(
  raw: FormDataEntryValue | null,
): { ok: true; metadata: DocumentMetadataParsed } | { ok: false; error: "invalid_input"; message: string } {
  if (typeof raw !== "string") return { ok: false, error: "invalid_input", message: "metadata missing" };
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, error: "invalid_input", message: "metadata is not valid JSON" };
  }
  if (json && typeof json === "object" && "topicId" in json) {
    const topicId = (json as { topicId?: unknown }).topicId;
    if (topicId === "" || topicId === undefined) (json as { topicId: unknown }).topicId = null;
  }
  const parsed = documentMetadataSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, error: "invalid_input", message: parsed.error.issues[0]?.message ?? "invalid metadata" };
  }
  return { ok: true, metadata: parsed.data };
}

/** Maps validated metadata to the `documents` table columns (includes legacy fields). */
export function toDocumentRow(metadata: DocumentMetadataParsed) {
  const legacyTitle = metadata.language === "ar" ? metadata.titleAr : metadata.titleFr;
  const legacyDescription = metadata.language === "ar" ? metadata.descriptionAr : metadata.descriptionFr;
  return {
    title_ar: metadata.titleAr,
    title_fr: metadata.titleFr,
    description_ar: metadata.descriptionAr,
    description_fr: metadata.descriptionFr,
    title: legacyTitle,
    description: legacyDescription,
    level: metadata.level,
    language: metadata.language,
    category_slug: metadata.categorySlug,
    topic_id: metadata.topicId,
    academic_year: metadata.academicYear,
    is_free: metadata.accessType === "free",
    price_mad: metadata.accessType === "free" ? null : metadata.priceMad,
    status: metadata.status,
  };
}

/** Deterministic-safe object path for a new PDF inside the private bucket. */
export function buildStoragePath(metadata: Pick<DocumentMetadataParsed, "level" | "categorySlug">): string {
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${metadata.level}/${metadata.categorySlug}/${id}.pdf`;
}

export async function uploadPdfToBucket(bucket: string, path: string, pdf: ValidatedPdf): Promise<{ ok: true } | { ok: false; error: "action_failed"; message: string }> {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "action_failed", message: "unavailable" };
  }
  const { error } = await supabase.storage.from(bucket).upload(path, pdf.bytes, {
    contentType: "application/pdf",
    upsert: false,
  });
  if (error) {
    console.error("[admin] storage upload failed:", error.message);
    return { ok: false, error: "action_failed", message: error.message };
  }
  return { ok: true };
}

export async function removeStorageObject(bucket: string, path: string): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.storage.from(bucket).remove([path]);
  } catch (error) {
    console.error("[admin] cleanup remove failed:", error);
  }
}

export const STORAGE_BUCKET = PDF_UPLOAD.bucket;
