import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import type { Category, Topic } from "@/types/document";

/** Localized category name from the DB row (falls back to the dictionary label). */
export function composeCategoryLabel(category: Category, dict: Dictionary, locale: Locale): string {
  const fromDb = locale === "ar" ? category.nameAr : category.nameFr;
  if (fromDb && fromDb.trim()) return fromDb;
  return dict.sections[category.slug as keyof typeof dict.sections] ?? category.slug;
}

/** Localized topic name from the DB row. */
export function composeTopicLabel(topic: Topic, locale: Locale): string {
  return locale === "ar" ? topic.titleAr : topic.titleFr;
}
