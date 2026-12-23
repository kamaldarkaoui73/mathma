import type { Metadata } from "next";
import { FilePlus2 } from "lucide-react";
import Link from "next/link";

import { DocumentsFilters } from "@/components/admin/documents-filters";
import { DocumentsTable } from "@/components/admin/documents-table";
import { EmptyState } from "@/components/ui/empty-state";
import { getDictionary } from "@/i18n/dictionary";
import { resolveLocale } from "@/i18n/server";
import { getAdminDocuments, getCategories, getTopics } from "@/lib/documents/queries";
import { parseDocumentFilters, type RawSearchParams } from "@/lib/documents/filters";
import { composeCategoryLabel } from "@/lib/admin/labels";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  return { title: getDictionary(locale).admin.documents.title, robots: { index: false, follow: false } };
}

export default async function AdminDocumentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const t = dict.admin.documents;
  const sp = await searchParams;

  const parsed = parseDocumentFilters(sp);
  const filters = { ...parsed, pageSize: ADMIN_PAGE_SIZE };
  const [result, categories, topics] = await Promise.all([
    getAdminDocuments(filters),
    getCategories(true),
    getTopics(undefined, true),
  ]);

  const categoryOptions = categories.map((c) => ({ slug: c.slug, name: composeCategoryLabel(c, dict, locale) }));

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const hasFilters = Boolean(filters.search || filters.level || filters.language || filters.categorySlug || filters.status || filters.academicYear);

  function pageHref(page: number): string {
    const qs = new URLSearchParams();
    if (filters.search) qs.set("q", filters.search);
    if (filters.level) qs.set("level", filters.level);
    if (filters.language) qs.set("lang", filters.language);
    if (filters.categorySlug) qs.set("category", filters.categorySlug);
    if (filters.status) qs.set("status", filters.status);
    if (filters.academicYear) qs.set("year", filters.academicYear);
    if (page > 1) qs.set("page", String(page));
    const query = qs.toString();
    return `/${locale}/admin/documents${query ? `?${query}` : ""}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{t.title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{t.subtitle}</p>
        </div>
        <Link
          href={`/${locale}/admin/documents/new`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
        >
          <FilePlus2 aria-hidden="true" className="h-4 w-4" />
          {t.add}
        </Link>
      </div>

      {result.notConfigured ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          {dict.admin.notConfigured}
        </div>
      ) : (
        <>
          <DocumentsFilters
            locale={locale}
            dict={dict}
            categories={categoryOptions}
            initial={{
              q: filters.search,
              level: filters.level,
              lang: filters.language,
              category: filters.categorySlug,
              status: filters.status,
              year: filters.academicYear,
            }}
          />

          <p className="text-sm text-ink-muted">
            {t.totalLabel} <span className="font-bold tabular-nums text-navy-900">{result.total}</span> {t.resultsLabel}
          </p>

          {result.documents.length === 0 ? (
            <EmptyState
              icon={<FilePlus2 aria-hidden="true" className="h-6 w-6" />}
              title={hasFilters ? t.emptyFiltered : t.empty}
              description={hasFilters ? t.emptyFilteredHint : t.emptyHint}
              action={
                hasFilters ? (
                  <Link
                    href={`/${locale}/admin/documents`}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-navy-200 bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-navy-50"
                  >
                    {t.reset}
                  </Link>
                ) : (
                  <Link
                    href={`/${locale}/admin/documents/new`}
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
                  >
                    {t.add}
                  </Link>
                )
              }
            />
          ) : (
            <>
              <DocumentsTable locale={locale} dict={dict} documents={result.documents} topics={topics} />

              {totalPages > 1 ? (
                <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
                  <Link
                    href={pageHref(Math.max(1, result.page - 1))}
                    aria-disabled={result.page <= 1}
                    className={
                      result.page <= 1
                        ? "pointer-events-none inline-flex h-10 items-center rounded-xl border border-border bg-white px-4 text-sm font-semibold text-ink-soft opacity-50"
                        : "inline-flex h-10 items-center rounded-xl border border-navy-200 bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-navy-50"
                    }
                  >
                    {t.paginationPrev}
                  </Link>
                  <span className="text-sm font-medium text-ink-muted">
                    {t.pageLabel} <span className="tabular-nums">{result.page}</span> / <span className="tabular-nums">{totalPages}</span>
                  </span>
                  <Link
                    href={pageHref(Math.min(totalPages, result.page + 1))}
                    aria-disabled={result.page >= totalPages}
                    className={
                      result.page >= totalPages
                        ? "pointer-events-none inline-flex h-10 items-center rounded-xl border border-border bg-white px-4 text-sm font-semibold text-ink-soft opacity-50"
                        : "inline-flex h-10 items-center rounded-xl border border-navy-200 bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-navy-50"
                    }
                  >
                    {t.paginationNext}
                  </Link>
                </nav>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}
