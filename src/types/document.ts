import { type AccessType, type CategorySlug, type DocumentStatus, type Language, type Level } from "@/lib/constants";

/**
 * Application-level types for the Mathma content model.
 * These mirror `supabase/migrations/0001_initial_schema.sql`
 * and the additive `0003_admin_dashboard.sql`.
 */

export type DocumentId = string;

export interface Category {
  slug: CategorySlug | string;
  audience: "student" | "teacher";
  nameAr: string;
  nameFr: string;
  descriptionAr: string | null;
  descriptionFr: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface Topic {
  id: string;
  slug: string;
  level: Level;
  titleAr: string;
  titleFr: string;
  descriptionAr: string | null;
  descriptionFr: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface DocumentRecord {
  id: DocumentId;
  title: string;
  description: string;
  /** Bilingual metadata (0003). May be null for legacy rows — use `localizeDocument`. */
  titleAr: string | null;
  titleFr: string | null;
  descriptionAr: string | null;
  descriptionFr: string | null;
  level: Level;
  language: Language;
  categorySlug: CategorySlug | string;
  topicId: string | null;
  academicYear: string;
  /** Object path inside the private bucket `fileBucket`. */
  filePath: string;
  /** Bucket holding `filePath` (`educational-documents` or legacy `documents`). */
  fileBucket: string;
  fileSizeBytes: number | null;
  /** Object path inside the `thumbnails` bucket, if any. */
  thumbnailPath: string | null;
  /** Reserved for future paid documents. Everything is free in v1. */
  isFree: boolean;
  priceMad: number | null;
  status: DocumentStatus;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

/** Fields an administrator submits when creating/editing document metadata. */
export interface DocumentMetadataInput {
  titleAr: string;
  titleFr: string;
  descriptionAr: string;
  descriptionFr: string;
  level: Level;
  language: Language;
  categorySlug: string;
  topicId: string | null;
  academicYear: string;
  accessType: AccessType;
  priceMad: number;
  status: DocumentStatus;
}

/** Normalised query used by document listings. */
export interface DocumentFilters {
  search?: string;
  level?: Level;
  language?: Language;
  categorySlug?: string;
  topicId?: string;
  academicYear?: string;
  status?: DocumentStatus;
  page: number;
  pageSize: number;
}

/** Snake-case row shape returned by Supabase for `public.documents`. */
export interface DocumentRow {
  id: string;
  title: string;
  description: string;
  title_ar: string | null;
  title_fr: string | null;
  description_ar: string | null;
  description_fr: string | null;
  level: Level;
  language: Language;
  category_slug: string;
  topic_id: string | null;
  academic_year: string;
  file_path: string;
  file_bucket: string;
  file_size_bytes: number | null;
  thumbnail_path: string | null;
  is_free: boolean;
  price_mad: number | null;
  status: DocumentStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface CategoryRow {
  slug: string;
  audience: "student" | "teacher";
  name_ar: string;
  name_fr: string;
  description_ar: string | null;
  description_fr: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface TopicRow {
  id: string;
  slug: string;
  level: Level;
  title_ar: string;
  title_fr: string;
  description_ar: string | null;
  description_fr: string | null;
  sort_order: number;
  is_active: boolean;
}

export function mapDocumentRow(row: DocumentRow): DocumentRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    titleAr: row.title_ar,
    titleFr: row.title_fr,
    descriptionAr: row.description_ar,
    descriptionFr: row.description_fr,
    level: row.level,
    language: row.language,
    categorySlug: row.category_slug,
    topicId: row.topic_id,
    academicYear: row.academic_year,
    filePath: row.file_path,
    fileBucket: row.file_bucket ?? "educational-documents",
    fileSizeBytes: row.file_size_bytes,
    thumbnailPath: row.thumbnail_path,
    isFree: row.is_free,
    priceMad: row.price_mad,
    status: row.status,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

export function mapCategoryRow(row: CategoryRow): Category {
  return {
    slug: row.slug,
    audience: row.audience,
    nameAr: row.name_ar,
    nameFr: row.name_fr,
    descriptionAr: row.description_ar,
    descriptionFr: row.description_fr,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

export function mapTopicRow(row: TopicRow): Topic {
  return {
    id: row.id,
    slug: row.slug,
    level: row.level,
    titleAr: row.title_ar,
    titleFr: row.title_fr,
    descriptionAr: row.description_ar,
    descriptionFr: row.description_fr,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

/** Locale-aware fields with a safe fallback chain: locale → other locale → legacy. */
export function localizeDocument(
  doc: Pick<DocumentRecord, "title" | "description" | "titleAr" | "titleFr" | "descriptionAr" | "descriptionFr">,
  locale: Language,
): { title: string; description: string } {
  const title =
    locale === "ar"
      ? doc.titleAr || doc.titleFr || doc.title
      : doc.titleFr || doc.titleAr || doc.title;
  const description =
    locale === "ar"
      ? doc.descriptionAr || doc.descriptionFr || doc.description
      : doc.descriptionFr || doc.descriptionAr || doc.description;
  return { title, description };
}
