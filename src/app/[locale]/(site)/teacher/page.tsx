import type { Metadata } from "next";
import { Presentation } from "lucide-react";

import { PublicDocumentListing } from "@/components/documents/public-document-listing";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs, PageHeader } from "@/components/ui/page-header";
import { resolveLocale } from "@/i18n/server";
import { getDictionary } from "@/i18n/dictionary";
import type { RawSearchParams } from "@/lib/documents/filters";

// Published content is fetched per request (Supabase) — never freeze at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  const dict = getDictionary(locale);
  return { title: dict.teacher.title, description: dict.teacher.intro };
}

export default async function TeacherPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const sp = await searchParams;

  return (
    <div className="bg-surface-muted">
      <div className="border-b border-border bg-white">
        <div className="mathma-container space-y-6 py-10 sm:py-14">
          <Breadcrumbs locale={locale} items={[{ label: dict.teacher.title }]} />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <PageHeader title={dict.teacher.title} description={dict.teacher.intro} />
            <Badge variant="turquoise" className="gap-1.5">
              <Presentation aria-hidden="true" className="h-3.5 w-3.5" />
              {dict.sections["lesson-plans"]}
            </Badge>
          </div>
        </div>
      </div>

      <div className="mathma-container py-10 sm:py-14">
        <PublicDocumentListing
          locale={locale}
          dict={dict}
          audience="teacher"
          basePath={`/${locale}/teacher`}
          searchParams={sp}
        />
      </div>
    </div>
  );
}
