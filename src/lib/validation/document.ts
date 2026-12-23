import { z } from "zod";

import {
  ACCESS_TYPES,
  AUDIENCES,
  CATEGORY_SLUGS,
  DOCUMENT_STATUSES,
  LANGUAGES,
  LEVELS,
  PDF_UPLOAD,
} from "@/lib/constants";

/* ────────────────────────────  Primitive fields  ──────────────────────────── */

export const levelSchema = z.enum(LEVELS);
export const languageSchema = z.enum(LANGUAGES);
export const audienceSchema = z.enum(AUDIENCES);
export const documentStatusSchema = z.enum(DOCUMENT_STATUSES);
export const accessTypeSchema = z.enum(ACCESS_TYPES);

const titleField = (prefix: string) =>
  z
    .string()
    .trim()
    .min(3, `validation.${prefix}title.tooShort`)
    .max(160, `validation.${prefix}title.tooLong`);

const descriptionField = (prefix: string) =>
  z
    .string()
    .trim()
    .min(10, `validation.${prefix}description.tooShort`)
    .max(2000, `validation.${prefix}description.tooLong`);

export const academicYearSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{4}$/, "validation.academicYear.invalid")
  .refine((value) => {
    const [start, end] = value.split("-").map(Number);
    return end === (start ?? 0) + 1;
  }, "validation.academicYear.invalid");

export const priceSchema = z
  .number({ invalid_type_error: "validation.price.invalid" })
  .min(0, "validation.price.negative")
  .max(9999, "validation.price.tooHigh")
  .multipleOf(0.01, "validation.price.precision");

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "validation.slug.invalid");

/* ─────────────────────────────  Document metadata  ───────────────────────── */

/**
 * Metadata payload for creating/updating a document.
 * Rules:
 *  - all four bilingual fields are required;
 *  - `accessType = "free"` forces `priceMad = 0`;
 *  - `accessType = "paid"` requires a positive price;
 *  - v1: a PUBLISHED document must be free.
 */
export const documentMetadataFields = z.object({
  titleAr: titleField("ar"),
  titleFr: titleField("fr"),
  descriptionAr: descriptionField("ar"),
  descriptionFr: descriptionField("fr"),
  level: levelSchema,
  language: languageSchema,
  categorySlug: z.enum(CATEGORY_SLUGS, { message: "validation.category.invalid" }),
  topicId: z.string().uuid("validation.topic.invalid").nullable(),
  academicYear: academicYearSchema,
  accessType: accessTypeSchema,
  priceMad: priceSchema,
  status: documentStatusSchema,
});

export const documentMetadataSchema = documentMetadataFields
  .superRefine((data, ctx) => {
    if (data.accessType === "paid" && data.priceMad <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["priceMad"],
        message: "validation.price.requiredWhenPaid",
      });
    }
    if (data.status === "published" && data.accessType === "paid") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["accessType"],
        message: "validation.accessType.publishedMustBeFree",
      });
    }
  })
  .transform((data) => ({
    ...data,
    priceMad: data.accessType === "free" ? 0 : data.priceMad,
  }));

export type DocumentMetadataValues = z.input<typeof documentMetadataSchema>;
export type DocumentMetadataParsed = z.output<typeof documentMetadataSchema>;

/* ───────────────────────────────  File upload  ────────────────────────────── */

/** Minimal shape shared by the browser `File` and a Node upload. */
export interface UploadedFileLike {
  name: string;
  type: string;
  size: number;
}

export const ALLOWED_PDF_EXTENSION = ".pdf";

/**
 * Validates a file as a PDF. Checks extension, MIME type and size.
 * NOTE: the server must additionally verify the file signature (`%PDF-`) —
 * see `hasPdfSignature`.
 */
export function validatePdfFile(file: UploadedFileLike): { ok: true } | { ok: false; reason: string } {
  const lowerName = file.name.toLowerCase();

  if (!lowerName.endsWith(ALLOWED_PDF_EXTENSION)) {
    return { ok: false, reason: "validation.file.extension" };
  }
  if (!(PDF_UPLOAD.allowedMimeTypes as readonly string[]).includes(file.type)) {
    return { ok: false, reason: "validation.file.type" };
  }
  if (file.size <= 0) {
    return { ok: false, reason: "validation.file.empty" };
  }
  if (file.size > PDF_UPLOAD.maxSizeBytes) {
    return { ok: false, reason: "validation.file.tooLarge" };
  }
  return { ok: true };
}

/** Zod schema for a `File` in the browser (used with React Hook Form). */
export const pdfFileSchema = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File,
  { message: "validation.file.required" },
).superRefine((file, ctx) => {
  const result = validatePdfFile(file);
  if (!result.ok) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: result.reason });
  }
});

/** Checks the PDF magic number (`%PDF-`) from the first bytes of a file. */
export function hasPdfSignature(header: Uint8Array): boolean {
  const signature = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"
  if (header.length < signature.length) return false;
  return signature.every((byte, index) => header[index] === byte);
}

/* ───────────────────────────  Create document form  ──────────────────────── */

export const createDocumentSchema = z.object({
  metadata: documentMetadataSchema,
  file: pdfFileSchema,
});

export type CreateDocumentValues = z.input<typeof createDocumentSchema>;

/* ─────────────────────────────  Categories/topics  ────────────────────────── */

export const categorySchema = z.object({
  slug: slugSchema,
  audience: audienceSchema,
  nameAr: z.string().trim().min(2, "validation.category.nameTooShort").max(100),
  nameFr: z.string().trim().min(2, "validation.category.nameTooShort").max(100),
  descriptionAr: z.string().trim().max(500).nullable().optional(),
  descriptionFr: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).max(999),
  isActive: z.boolean().default(true),
});

export type CategoryValues = z.input<typeof categorySchema>;

/** Editing an existing category — the slug is the primary key and is immutable. */
export const categoryUpdateSchema = categorySchema.omit({ slug: true });
export type CategoryUpdateValues = z.input<typeof categoryUpdateSchema>;

export const topicSchema = z.object({
  slug: slugSchema,
  level: levelSchema,
  titleAr: z.string().trim().min(2, "validation.topic.titleTooShort").max(160),
  titleFr: z.string().trim().min(2, "validation.topic.titleTooShort").max(160),
  descriptionAr: z.string().trim().max(500).nullable().optional(),
  descriptionFr: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).max(999),
  isActive: z.boolean().default(true),
});

export type TopicValues = z.input<typeof topicSchema>;

/* ─────────────────────────────  Admin login form  ─────────────────────────── */

export const adminLoginSchema = z.object({
  email: z.string().trim().email("validation.email.invalid"),
  password: z.string().min(8, "validation.password.tooShort").max(72, "validation.password.tooLong"),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;
