/**
 * Query-string helpers for document listings.
 * Pure functions — no framework imports — so they can be unit-tested and reused
 * by server components, API routes and the future admin dashboard.
 */
import {
  DOCUMENT_STATUSES,
  LANGUAGES,
  LEVELS,
  PAGE_SIZE,
  type DocumentStatus,
  type Language,
  type Level,
} from "@/lib/constants";
import type { DocumentFilters } from "@/types/document";

export type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseEnum<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export function parseDocumentFilters(params: RawSearchParams): DocumentFilters {
  const search = first(params["q"])?.trim();
  const pageRaw = Number.parseInt(first(params["page"]) ?? "1", 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  return {
    search: search ? search.slice(0, 100) : undefined,
    level: parseEnum<Level>(first(params["level"]), LEVELS),
    language: parseEnum<Language>(first(params["lang"]), LANGUAGES),
    categorySlug: first(params["category"]),
    topicId: first(params["topic"]),
    academicYear: first(params["year"]),
    status: parseEnum<DocumentStatus>(first(params["status"]), DOCUMENT_STATUSES),
    page,
    pageSize: PAGE_SIZE,
  };
}

/** Converts filters to a clean query string, dropping empty values. */
export function buildFilterQuery(filters: Partial<DocumentFilters>): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("q", filters.search);
  if (filters.level) params.set("level", filters.level);
  if (filters.language) params.set("lang", filters.language);
  if (filters.categorySlug) params.set("category", filters.categorySlug);
  if (filters.topicId) params.set("topic", filters.topicId);
  if (filters.academicYear) params.set("year", filters.academicYear);
  if (filters.status) params.set("status", filters.status);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export function hasActiveFilters(filters: DocumentFilters): boolean {
  return Boolean(
    filters.search || filters.level || filters.language || filters.categorySlug || filters.topicId || filters.academicYear,
  );
}
