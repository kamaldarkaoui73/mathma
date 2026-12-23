import { ArrowLeft, ArrowRight, FileText } from "lucide-react";

import { DocumentCard } from "@/components/documents/document-card";
import { PublicDocumentFilters } from "@/components/documents/public-document-filters";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { getCategories, getPublishedDocuments } from "@/lib/documents/queries";
import { parseDocumentFilters, type RawSearchParams } from "@/lib/documents/filters";
import { CATEGORY_DEFINITIONS, categoryLabel, isCategorySlug, type Audience } from "@/lib/constants";

export interface PublicDocumentListingProps {
  locale: Locale;
  dict: Dictionary;
  audience: Audience;
  basePath: string;
  searchParams: RawSearchParams;
}

/**
 * Public document listing used by both the student and teacher areas.
 * Only PUBLISHED documents are fetched (explicit filter + RLS).
 */
export async function PublicDocumentListing({ locale, dict, audience, basePath, searchParams }: PublicDocumentListingProps) {
  const t = dict.documents;
  const parsed = parseDocumentFilters(searchParams);
  const audienceSlugs: string[] = CATEGORY_DEFINITIONS.filter((c) => c.audience === audience).map((c) => c.slug);
  const categoryFilter = parsed.categorySlug && audienceSlugs.includes(parsed.categorySlug) ? parsed.categorySlug : undefined;

  const [result, dbCategories] = await Promise.all([
    getPublishedDocuments({
      audience,
      level: parsed.level,
      language: parsed.language,
      categorySlug: categoryFilter,
      page: parsed.page,
    }),
    getCategories(),
  ]);

  // Category options: DB rows when available, otherwise the static catalogue.
  const dbBySlug = new Map(dbCategories.map((c) => [c.slug, c]));
  const categoryOptions = audienceSlugs.map((slug) => {
    const db = dbBySlug.get(slug);
    if (db) {
      const name = locale === "ar" ? db.nameAr : db.nameFr;
      if (name && name.trim()) return { slug, label: name };
    }
    return { slug, label: isCategorySlug(slug) ? categoryLabel(dict.sections, slug) : slug };
  });

  const hasFilters = Boolean(parsed.level || parsed.language || categoryFilter);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  if (result.notConfigured) {
    return (
      <EmptyState
        icon={<FileText aria-hidden="true" className="h-6 w-6" />}
        title={t.notConfigured}
        description={t.notConfiguredHint}
        action={
          <ButtonLink href={`/${locale}`} variant="outline">
            <Arrow aria-hidden="true" className="h-4 w-4 rotate-180" />
            {dict.common.backHome}
          </ButtonLink>
        }
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  function pageHref(page: number): string {
    const qs = new URLSearchParams();
    if (parsed.level) qs.set("level", parsed.level);
    if (parsed.language) qs.set("lang", parsed.language);
    if (categoryFilter) qs.set("category", categoryFilter);
    if (page > 1) qs.set("page", String(page));
    const query = qs.toString();
    return `${basePath}${query ? `?${query}` : ""}`;
  }

  return (
    <div className="space-y-6">
      <PublicDocumentFilters
        locale={locale}
        basePath={basePath}
        dict={dict}
        categories={categoryOptions}
        initial={{ level: parsed.level, lang: parsed.language, category: categoryFilter }}
      />

      <p className="text-sm text-ink-muted">
        <span className="font-bold tabular-nums text-navy-900">{result.total}</span> {t.resultsCount}
      </p>

      {result.documents.length === 0 ? (
        <EmptyState
          icon={<FileText aria-hidden="true" className="h-6 w-6" />}
          title={hasFilters ? t.noResults : t.empty}
          description={hasFilters ? t.noResultsHint : t.emptyHint}
          action={
            hasFilters ? (
              <ButtonLink href={basePath} variant="outline" size="sm">
                {t.reset}
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              locale={locale}
              downloadHref={`/api/documents/${doc.id}/download`}
            />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
          <ButtonLink href={pageHref(Math.max(1, result.page - 1))} variant="outline" size="sm" aria-disabled={result.page <= 1}>
            {locale === "ar" ? "السابق" : "Précédent"}
          </ButtonLink>
          <span className="text-sm font-medium text-ink-muted">
            {result.page} / {totalPages}
          </span>
          <ButtonLink href={pageHref(Math.min(totalPages, result.page + 1))} variant="outline" size="sm" aria-disabled={result.page >= totalPages}>
            {locale === "ar" ? "التالي" : "Suivant"}
          </ButtonLink>
        </nav>
      ) : null}
    </div>
  );
}
