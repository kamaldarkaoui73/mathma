import type { Metadata } from "next";

import { CategoryManager } from "@/components/admin/category-manager";
import { getDictionary } from "@/i18n/dictionary";
import { resolveLocale } from "@/i18n/server";
import { getCategories } from "@/lib/documents/queries";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  return { title: getDictionary(locale).admin.categories.title, robots: { index: false, follow: false } };
}

export default async function AdminCategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const t = dict.admin.categories;
  const categories = await getCategories(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{t.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.subtitle}</p>
      </div>
      <CategoryManager locale={locale} dict={dict} categories={categories} />
    </div>
  );
}
