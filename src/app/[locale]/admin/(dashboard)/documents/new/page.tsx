import type { Metadata } from "next";

import { DocumentForm } from "@/components/admin/document-form";
import { getDictionary } from "@/i18n/dictionary";
import { resolveLocale } from "@/i18n/server";
import { composeCategoryLabel } from "@/lib/admin/labels";
import { getCategories, getTopics } from "@/lib/documents/queries";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  return { title: getDictionary(locale).admin.form.newTitle, robots: { index: false, follow: false } };
}

export default async function NewDocumentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const t = dict.admin.form;

  const [categories, topics] = await Promise.all([getCategories(true), getTopics(undefined, true)]);

  const categoryOptions = categories.map((c) => ({ slug: c.slug, name: composeCategoryLabel(c, dict, locale) }));
  const topicOptions = topics.map((topic) => ({
    id: topic.id,
    level: topic.level,
    title: locale === "ar" ? topic.titleAr : topic.titleFr,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{t.newTitle}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.newSubtitle}</p>
      </div>
      <DocumentForm locale={locale} dict={dict} categories={categoryOptions} topics={topicOptions} mode="create" />
    </div>
  );
}
