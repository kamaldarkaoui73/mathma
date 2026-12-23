"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form-field";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { LANGUAGES, LEVELS } from "@/lib/constants";

export interface PublicDocumentFiltersProps {
  locale: Locale;
  basePath: string;
  dict: Dictionary;
  categories: { slug: string; label: string }[];
  initial: { level?: string; lang?: string; category?: string };
}

/** Compact URL-driven filter bar for the public student/teacher listings. */
export function PublicDocumentFilters({ locale, basePath, dict, categories, initial }: PublicDocumentFiltersProps) {
  const router = useRouter();
  const t = dict.documents;

  function navigate(formData: FormData) {
    const params = new URLSearchParams();
    const level = String(formData.get("level") ?? "");
    const lang = String(formData.get("lang") ?? "");
    const category = String(formData.get("category") ?? "");
    if (level) params.set("level", level);
    if (lang) params.set("lang", lang);
    if (category) params.set("category", category);
    const qs = params.toString();
    router.push(`${basePath}${qs ? `?${qs}` : ""}`);
  }

  return (
    <form action={navigate} className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-card sm:flex-row sm:items-end">
      <div className="flex-1">
        <label htmlFor="public-level" className="mb-1.5 block text-xs font-semibold text-ink-muted">
          {t.filterByLevel}
        </label>
        <Select id="public-level" name="level" defaultValue={initial.level ?? ""}>
          <option value="">{t.all}</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {dict.levels[l]}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex-1">
        <label htmlFor="public-lang" className="mb-1.5 block text-xs font-semibold text-ink-muted">
          {t.filterByLanguage}
        </label>
        <Select id="public-lang" name="lang" defaultValue={initial.lang ?? ""}>
          <option value="">{t.all}</option>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {dict.languages[l]}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex-1">
        <label htmlFor="public-category" className="mb-1.5 block text-xs font-semibold text-ink-muted">
          {t.filterByCategory}
        </label>
        <Select id="public-category" name="category" defaultValue={initial.category ?? ""}>
          <option value="">{t.all}</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </Select>
      </div>
      <Button type="submit" variant="primary" className="sm:w-auto">
        {t.apply}
      </Button>
      {locale ? <input type="hidden" name="locale" value={locale} readOnly /> : null}
    </form>
  );
}
