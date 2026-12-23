"use client";

import { RotateCcw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/form-field";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { DEFAULT_ACADEMIC_YEAR, DOCUMENT_STATUSES, LANGUAGES, LEVELS } from "@/lib/constants";

export interface DocumentsFiltersProps {
  locale: Locale;
  dict: Dictionary;
  categories: { slug: string; name: string }[];
  initial: {
    q?: string;
    level?: string;
    lang?: string;
    category?: string;
    status?: string;
    year?: string;
  };
}

/** URL-driven filter bar for the admin documents table (shareable, GET-style). */
export function DocumentsFilters({ locale, dict, categories, initial }: DocumentsFiltersProps) {
  const router = useRouter();
  const t = dict.admin.documents;
  const [q, setQ] = useState(initial.q ?? "");
  const [level, setLevel] = useState(initial.level ?? "");

  function submit(formData: FormData) {
    const params = new URLSearchParams();
    const values: Record<string, string> = {
      q: String(formData.get("q") ?? "").trim(),
      level: String(formData.get("level") ?? ""),
      lang: String(formData.get("lang") ?? ""),
      category: String(formData.get("category") ?? ""),
      status: String(formData.get("status") ?? ""),
      year: String(formData.get("year") ?? "").trim(),
    };
    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    router.push(`/${locale}/admin/documents${qs ? `?${qs}` : ""}`);
  }

  function reset() {
    setQ("");
    setLevel("");
    router.push(`/${locale}/admin/documents`);
  }

  const hasFilters = Boolean(
    initial.q || initial.level || initial.lang || initial.category || initial.status || initial.year,
  );

  return (
    <form action={submit} className="rounded-2xl border border-border bg-white p-4 shadow-card sm:p-5" role="search">
      <div className="grid gap-4 md:grid-cols-12">
        <FormField id="filter-q" label={t.searchLabel} className="md:col-span-4">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <Input
              id="filter-q"
              name="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="ps-9"
            />
          </div>
        </FormField>

        <FormField id="filter-level" label={t.level} className="md:col-span-2">
          <Select id="filter-level" name="level" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">{t.all}</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {dict.levels[l]}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField id="filter-lang" label={t.language} className="md:col-span-2">
          <Select id="filter-lang" name="lang" defaultValue={initial.lang ?? ""}>
            <option value="">{t.all}</option>
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {dict.languages[l]}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField id="filter-status" label={t.status} className="md:col-span-2">
          <Select id="filter-status" name="status" defaultValue={initial.status ?? ""}>
            <option value="">{t.all}</option>
            {DOCUMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "published" ? t.statusPublished : t.statusDraft}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField id="filter-year" label={t.year} className="md:col-span-2">
          <Input id="filter-year" name="year" defaultValue={initial.year ?? ""} placeholder={DEFAULT_ACADEMIC_YEAR} />
        </FormField>

        <FormField id="filter-category" label={t.category} className="md:col-span-6">
          <Select id="filter-category" name="category" defaultValue={initial.category ?? ""}>
            <option value="">{t.all}</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="flex items-end gap-2 md:col-span-6">
          <Button type="submit" variant="primary" className="w-full sm:w-auto">
            <Search aria-hidden="true" className="h-4 w-4" />
            {t.apply}
          </Button>
          {hasFilters ? (
            <Button type="button" variant="outline" onClick={reset}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              {t.reset}
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  );
}
