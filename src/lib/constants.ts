/**
 * Domain constants shared by UI, validation and the database schema.
 * Keep this file free of React or framework imports.
 */

export const LEVELS = ["1AC", "2AC", "3AC"] as const;
export type Level = (typeof LEVELS)[number];

export const LANGUAGES = ["ar", "fr"] as const;
export type Language = (typeof LANGUAGES)[number];

export const AUDIENCES = ["student", "teacher"] as const;
export type Audience = (typeof AUDIENCES)[number];

export const DOCUMENT_STATUSES = ["draft", "published"] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

/** Access type reserved for the future paid phase. Published docs are free in v1. */
export const ACCESS_TYPES = ["free", "paid"] as const;
export type AccessType = (typeof ACCESS_TYPES)[number];

/** Slugs for every student and teacher section (also used as category slugs). */
export const CATEGORY_SLUGS = [
  // Student area
  "lessons",
  "exercises",
  "homework",
  "local-exams",
  "regional-exams",
  "corrections",
  // Teacher area
  "lesson-plans",
  "exercise-collections",
  "supervised-tests",
  "local-exam-models",
  "regional-exam-models",
  "marking-schemes",
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export interface CategoryDefinition {
  slug: CategorySlug;
  audience: Audience;
  /** Lower number = shown first in navigation. */
  order: number;
}

/**
 * Default catalogue. The database `categories` table mirrors these slugs so the
 * admin can later rename, reorder or add categories without a code change.
 */
export const CATEGORY_DEFINITIONS: readonly CategoryDefinition[] = [
  { slug: "lessons", audience: "student", order: 1 },
  { slug: "exercises", audience: "student", order: 2 },
  { slug: "homework", audience: "student", order: 3 },
  { slug: "local-exams", audience: "student", order: 4 },
  { slug: "regional-exams", audience: "student", order: 5 },
  { slug: "corrections", audience: "student", order: 6 },
  { slug: "lesson-plans", audience: "teacher", order: 1 },
  { slug: "exercise-collections", audience: "teacher", order: 2 },
  { slug: "supervised-tests", audience: "teacher", order: 3 },
  { slug: "local-exam-models", audience: "teacher", order: 4 },
  { slug: "regional-exam-models", audience: "teacher", order: 5 },
  { slug: "marking-schemes", audience: "teacher", order: 6 },
] as const;

export function getCategoriesByAudience(audience: Audience): CategoryDefinition[] {
  return CATEGORY_DEFINITIONS.filter((c) => c.audience === audience).sort((a, b) => a.order - b.order);
}

export function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

/** Narrowing accessor for the localized category label of a (possibly DB-sourced) slug. */
export function categoryLabel(sections: Record<CategorySlug, string>, slug: string): string {
  return isCategorySlug(slug) ? sections[slug] : slug;
}

/** Upload constraints — enforced in the browser (UX) and on the server (authority). */
export const PDF_UPLOAD = {
  allowedMimeTypes: ["application/pdf"],
  allowedExtensions: [".pdf"],
  /** 20 MB */
  maxSizeBytes: 20 * 1024 * 1024,
  bucket: "educational-documents",
  /** Legacy bucket used by rows created before 0003; kept for compatibility. */
  legacyBucket: "documents",
  thumbnailBucket: "thumbnails",
} as const;

/** Short-lived signed URL lifetime for document downloads (seconds). */
export const SIGNED_URL_TTL_SECONDS = 60;

export const ADMIN_PAGE_SIZE = 10;

export const ACADEMIC_YEAR_PATTERN = /^\d{4}-\d{4}$/;

/** Currency used for future paid documents. */
export const PRICE_CURRENCY = "MAD";

export const DEFAULT_ACADEMIC_YEAR = "2025-2026";

export const PAGE_SIZE = 12;
