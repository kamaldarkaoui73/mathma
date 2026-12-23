import type { Metadata } from "next";
import { FilePlus2, FolderTree, ListTree } from "lucide-react";
import Link from "next/link";

import { StatsCards } from "@/components/admin/stats-cards";
import { EmptyState } from "@/components/ui/empty-state";
import { getDictionary } from "@/i18n/dictionary";
import { resolveLocale } from "@/i18n/server";
import { getAdminDocuments, getAdminStats } from "@/lib/documents/queries";
import { localizeDocument } from "@/types/document";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  return { title: getDictionary(locale).admin.title, robots: { index: false, follow: false } };
}

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const t = dict.admin.dashboard;

  const [stats, recent] = await Promise.all([
    getAdminStats(),
    getAdminDocuments({ page: 1, pageSize: 5 }),
  ]);

  if (!stats) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
        {dict.admin.notConfigured}
      </div>
    );
  }

  const quickActions = [
    { href: `/${locale}/admin/documents/new`, label: dict.admin.nav.newDocument, icon: FilePlus2 },
    { href: `/${locale}/admin/categories`, label: dict.admin.nav.categories, icon: FolderTree },
    { href: `/${locale}/admin/topics`, label: dict.admin.nav.topics, icon: ListTree },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{dict.admin.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{dict.admin.subtitle}</p>
      </div>

      <StatsCards stats={stats} locale={locale} />

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-navy-900">{t.recentTitle}</h2>
            <Link href={`/${locale}/admin/documents`} className="text-sm font-semibold text-turquoise-700 hover:text-turquoise-800">
              {t.viewAll}
            </Link>
          </div>

          {recent.documents.length === 0 ? (
            <EmptyState
              className="mt-5 border-0 py-8"
              icon={<FilePlus2 aria-hidden="true" className="h-6 w-6" />}
              title={t.empty}
              description={t.emptyHint}
              action={
                <Link
                  href={`/${locale}/admin/documents/new`}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
                >
                  {t.addFirst}
                </Link>
              }
            />
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recent.documents.map((doc) => {
                const localized = localizeDocument(doc, locale);
                return (
                  <li key={doc.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy-900">{localized.title}</p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {doc.level} · {dict.languages[doc.language]} · {doc.academicYear}
                      </p>
                    </div>
                    <Link
                      href={`/${locale}/admin/documents/${doc.id}/edit`}
                      className="shrink-0 text-xs font-semibold text-turquoise-700 hover:text-turquoise-800"
                    >
                      {dict.admin.documents.edit}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6">
          <h2 className="text-lg font-extrabold text-navy-900">{t.quickActions}</h2>
          <div className="mt-4 flex flex-col gap-2">
            {quickActions.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-navy-900 transition-colors hover:border-turquoise-200 hover:bg-turquoise-50"
              >
                <Icon aria-hidden="true" className="h-4 w-4 text-turquoise-600" />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
