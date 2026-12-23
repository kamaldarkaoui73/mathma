import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  ADMIN_PAGE_SIZE,
  CATEGORY_DEFINITIONS,
  DEFAULT_ACADEMIC_YEAR,
  SIGNED_URL_TTL_SECONDS,
  type Audience,
  type DocumentStatus,
  type Language,
  type Level,
} from "@/lib/constants";
import {
  mapCategoryRow,
  mapDocumentRow,
  mapTopicRow,
  type Category,
  type CategoryRow,
  type DocumentFilters,
  type DocumentRecord,
  type DocumentRow,
  type Topic,
  type TopicRow,
} from "@/types/document";

export interface DocumentListResult {
  documents: DocumentRecord[];
  total: number;
  page: number;
  pageSize: number;
  /** True when Supabase is not configured — callers render a setup/empty state. */
  notConfigured?: boolean;
}

export interface AdminStats {
  total: number;
  published: number;
  drafts: number;
}

const EMPTY_RESULT = (pageSize: number): DocumentListResult => ({
  documents: [],
  total: 0,
  page: 1,
  pageSize,
  notConfigured: true,
});

/** Remove characters that would break the PostgREST `or` filter syntax. */
function sanitizeSearch(search: string): string {
  return search.replace(/[%,()*\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

function audienceCategorySlugs(audience: Audience): string[] {
  return CATEGORY_DEFINITIONS.filter((c) => c.audience === audience).map((c) => c.slug);
}

/* ─────────────────────────────  Public queries  ───────────────────────────── */

export interface PublicDocumentQuery {
  audience: Audience;
  level?: Level;
  language?: Language;
  categorySlug?: string;
  page?: number;
}

/**
 * Published documents for the public student/teacher areas.
 * Always filters `status = 'published'` explicitly (RLS enforces it too).
 */
export async function getPublishedDocuments(query: PublicDocumentQuery): Promise<DocumentListResult> {
  const pageSize = 12;
  const page = Math.max(1, query.page ?? 1);
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return EMPTY_RESULT(pageSize);
  }

  const allowed = audienceCategorySlugs(query.audience);
  const categorySlug = query.categorySlug && allowed.includes(query.categorySlug) ? query.categorySlug : undefined;

  let request = supabase
    .from("documents")
    .select("*", { count: "exact" })
    .eq("status", "published")
    .in("category_slug", allowed);

  if (query.level) request = request.eq("level", query.level);
  if (query.language) request = request.eq("language", query.language);
  if (categorySlug) request = request.eq("category_slug", categorySlug);

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request
    .order("published_at", { ascending: false, nullsFirst: false })
    .range(from, from + pageSize - 1);

  if (error) {
    console.error("[queries] getPublishedDocuments failed:", error.message);
    return { documents: [], total: 0, page, pageSize };
  }

  return {
    documents: ((data ?? []) as DocumentRow[]).map(mapDocumentRow),
    total: count ?? 0,
    page,
    pageSize,
  };
}

/* ─────────────────────────────  Admin queries  ────────────────────────────── */

/** Admin listing with search across all four bilingual fields and filters. */
export async function getAdminDocuments(filters: DocumentFilters): Promise<DocumentListResult> {
  const page = Math.max(1, filters.page || 1);
  const pageSize = filters.pageSize || ADMIN_PAGE_SIZE;
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return EMPTY_RESULT(pageSize);
  }

  let request = supabase.from("documents").select("*", { count: "exact" });

  const search = filters.search ? sanitizeSearch(filters.search) : "";
  if (search) {
    const term = `%${search}%`;
    request = request.or(
      [
        `title_ar.ilike.${term}`,
        `title_fr.ilike.${term}`,
        `description_ar.ilike.${term}`,
        `description_fr.ilike.${term}`,
        `title.ilike.${term}`,
      ].join(","),
    );
  }
  if (filters.level) request = request.eq("level", filters.level);
  if (filters.language) request = request.eq("language", filters.language);
  if (filters.categorySlug) request = request.eq("category_slug", filters.categorySlug);
  if (filters.topicId) request = request.eq("topic_id", filters.topicId);
  if (filters.academicYear) request = request.eq("academic_year", filters.academicYear);
  if (filters.status) request = request.eq("status", filters.status);

  const from = (page - 1) * pageSize;
  const { data, count, error } = await request
    .order("updated_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) {
    console.error("[queries] getAdminDocuments failed:", error.message);
    return { documents: [], total: 0, page, pageSize };
  }

  return {
    documents: ((data ?? []) as DocumentRow[]).map(mapDocumentRow),
    total: count ?? 0,
    page,
    pageSize,
  };
}

export async function getAdminDocumentById(id: string): Promise<DocumentRecord | null> {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return null;
  }
  const { data, error } = await supabase.from("documents").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error("[queries] getAdminDocumentById failed:", error.message);
    return null;
  }
  return data ? mapDocumentRow(data as DocumentRow) : null;
}

export async function getAdminStats(): Promise<AdminStats | null> {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return null;
  }

  const [totalRes, publishedRes, draftRes] = await Promise.all([
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase.from("documents").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("documents").select("id", { count: "exact", head: true }).eq("status", "draft"),
  ]);

  if (totalRes.error || publishedRes.error || draftRes.error) {
    console.error("[queries] getAdminStats failed:", totalRes.error?.message ?? publishedRes.error?.message ?? draftRes.error?.message);
    return null;
  }

  return {
    total: totalRes.count ?? 0,
    published: publishedRes.count ?? 0,
    drafts: draftRes.count ?? 0,
  };
}

/* ───────────────────────────────  Taxonomy  ──────────────────────────────── */

export async function getCategories(includeInactive = false): Promise<Category[]> {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return [];
  }
  let request = supabase.from("categories").select("*").order("audience").order("sort_order");
  if (!includeInactive) request = request.eq("is_active", true);
  const { data, error } = await request;
  if (error) {
    console.error("[queries] getCategories failed:", error.message);
    return [];
  }
  return ((data ?? []) as CategoryRow[]).map(mapCategoryRow);
}

export async function getTopics(level?: Level, includeInactive = false): Promise<Topic[]> {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return [];
  }
  let request = supabase.from("topics").select("*").order("level").order("sort_order");
  if (level) request = request.eq("level", level);
  if (!includeInactive) request = request.eq("is_active", true);
  const { data, error } = await request;
  if (error) {
    console.error("[queries] getTopics failed:", error.message);
    return [];
  }
  return ((data ?? []) as TopicRow[]).map(mapTopicRow);
}

/* ─────────────────────────────  Signed URLs  ─────────────────────────────── */

/**
 * Creates a short-lived signed URL for a document file.
 * Uses the caller-scoped server client so storage RLS decides access:
 * published files are readable; draft files only by admins.
 */
export async function createSignedDocumentUrl(
  fileBucket: string,
  filePath: string,
  expiresIn: number = SIGNED_URL_TTL_SECONDS,
): Promise<string | null> {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return null;
  }
  const { data, error } = await supabase.storage.from(fileBucket).createSignedUrl(filePath, expiresIn);
  if (error || !data?.signedUrl) {
    console.error("[queries] createSignedDocumentUrl failed:", error?.message);
    return null;
  }
  return data.signedUrl;
}

/* ───────────────────────────────  Defaults  ──────────────────────────────── */

export function getDefaultAcademicYear(): string {
  return DEFAULT_ACADEMIC_YEAR;
}

export type { DocumentStatus };
