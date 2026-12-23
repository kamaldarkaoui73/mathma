"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/form-field";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { updateCategory } from "@/lib/admin/actions/taxonomy";
import { composeCategoryLabel } from "@/lib/admin/labels";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/document";

export interface CategoryManagerProps {
  locale: Locale;
  dict: Dictionary;
  categories: Category[];
}

export function CategoryManager({ locale, dict, categories }: CategoryManagerProps) {
  const t = dict.admin.categories;
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (categories.length === 0) {
    return <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-8 text-center text-sm text-ink-muted">{t.empty}</div>;
  }

  const sorted = [...categories].sort((a, b) => (a.audience === b.audience ? a.sortOrder - b.sortOrder : a.audience.localeCompare(b.audience)));

  function onSubmit(slug: string, formData: FormData) {
    setNotice(null);
    setError(null);
    setSavingSlug(slug);
    startTransition(async () => {
      const result = await updateCategory(slug, {
        audience: formData.get("audience") === "teacher" ? "teacher" : "student",
        nameAr: String(formData.get("nameAr") ?? "").trim(),
        nameFr: String(formData.get("nameFr") ?? "").trim(),
        descriptionAr: String(formData.get("descriptionAr") ?? "").trim() || null,
        descriptionFr: String(formData.get("descriptionFr") ?? "").trim() || null,
        sortOrder: Number(formData.get("sortOrder") ?? 0),
        isActive: formData.get("isActive") === "on",
      });
      setSavingSlug(null);
      if (!result.ok) {
        setError(t.saveFailed);
        return;
      }
      setNotice(t.savedOk);
    });
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {notice}
        </div>
      ) : null}
      {error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {sorted.map((category) => {
          const busy = isPending && savingSlug === category.slug;
          return (
            <form
              key={category.slug}
              action={(formData) => onSubmit(category.slug, formData)}
              className="rounded-2xl border border-border bg-white p-5 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant={category.audience === "student" ? "turquoise" : "navy"}>
                    {category.audience === "student" ? t.audienceStudent : t.audienceTeacher}
                  </Badge>
                  <span className="font-mono text-xs text-ink-soft" dir="ltr">
                    {category.slug}
                  </span>
                </div>
                <span className="text-xs font-semibold text-ink-muted">{composeCategoryLabel(category, dict, locale)}</span>
              </div>

              <input type="hidden" name="audience" value={category.audience} />

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <FormField id={`nameAr-${category.slug}`} label={t.nameAr} required>
                  <Input id={`nameAr-${category.slug}`} name="nameAr" dir="rtl" defaultValue={category.nameAr} required minLength={2} maxLength={100} />
                </FormField>
                <FormField id={`nameFr-${category.slug}`} label={t.nameFr} required>
                  <Input id={`nameFr-${category.slug}`} name="nameFr" dir="ltr" defaultValue={category.nameFr} required minLength={2} maxLength={100} />
                </FormField>
                <FormField id={`descAr-${category.slug}`} label={t.descriptionAr}>
                  <Textarea id={`descAr-${category.slug}`} name="descriptionAr" dir="rtl" rows={2} defaultValue={category.descriptionAr ?? ""} maxLength={500} />
                </FormField>
                <FormField id={`descFr-${category.slug}`} label={t.descriptionFr}>
                  <Textarea id={`descFr-${category.slug}`} name="descriptionFr" dir="ltr" rows={2} defaultValue={category.descriptionFr ?? ""} maxLength={500} />
                </FormField>
                <FormField id={`order-${category.slug}`} label={t.sortOrder}>
                  <Input id={`order-${category.slug}`} name="sortOrder" type="number" min={0} max={999} dir="ltr" defaultValue={category.sortOrder} />
                </FormField>
                <label className="flex items-end gap-2 pb-2 text-sm font-semibold text-navy-900">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={category.isActive}
                    className="h-4 w-4 rounded border-navy-300 text-turquoise-600 focus:ring-turquoise-500"
                  />
                  {t.active}
                </label>
              </div>

              <div className="mt-4 flex justify-end">
                <Button type="submit" size="sm" variant="primary" isLoading={busy} disabled={isPending}>
                  {!busy ? <Save aria-hidden="true" className="h-4 w-4" /> : null}
                  {busy ? t.saving : t.save}
                </Button>
              </div>
            </form>
          );
        })}
      </div>
      <p className={cn("text-xs text-ink-soft")}>{t.note}</p>
    </div>
  );
}
