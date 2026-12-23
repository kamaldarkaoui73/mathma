import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DocumentForm } from "@/components/admin/document-form";
import { getDictionary } from "@/i18n/dictionary";
import { resolveLocale } from "@/i18n/server";
import { composeCategoryLabel } from "@/lib/admin/labels";
import { getAdminDocumentById, getCategories, getTopics } from "@/lib/documents/queries";
import { isCategorySlug, type CategorySlug } from "@/lib/constants";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  return { title: getDictionary(locale).admin.form.editTitle, robots: { index: false, follow: false } };
}

export default async function EditDocumentPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const t = dict.admin.form;

  const [document, categories, topics] = await Promise.all([
    getAdminDocumentById(id),
    getCategories(true),
    getTopics(undefined, true),
  ]);

  if (!document) notFound();

  const categoryOptions = categories.map((c) => ({ slug: c.slug, name: composeCategoryLabel(c, dict, locale) }));
  const topicOptions = topics.map((topic) => ({
    id: topic.id,
    level: topic.level,
    title: locale === "ar" ? topic.titleAr : topic.titleFr,
  }));

  // Never silently remap an unknown stored category: keep the raw slug visible
  // and let the form validation require a valid category before saving.
  const knownCategory = isCategorySlug(document.categorySlug);
  const unknownCategorySlug = knownCategory ? null : document.categorySlug;

  const defaultValues = {
    titleAr: document.titleAr ?? document.title,
    titleFr: document.titleFr ?? document.title,
    descriptionAr: document.descriptionAr ?? document.description,
    descriptionFr: document.descriptionFr ?? document.description,
    level: document.level,
    language: document.language,
    categorySlug: document.categorySlug as CategorySlug,
    topicId: document.topicId,
    academicYear: document.academicYear,
    accessType: document.isFree ? ("free" as const) : ("paid" as const),
    priceMad: document.priceMad ?? 0,
    status: document.status,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{t.editTitle}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.editSubtitle}</p>
      </div>
      <DocumentForm
        locale={locale}
        dict={dict}
        categories={categoryOptions}
        topics={topicOptions}
        mode="edit"
        documentId={document.id}
        defaultValues={defaultValues}
        unknownCategorySlug={unknownCategorySlug}
        currentFileName={document.filePath.split("/").pop() ?? document.filePath}
        currentFileSize={document.fileSizeBytes}
      />
    </div>
  );
}
