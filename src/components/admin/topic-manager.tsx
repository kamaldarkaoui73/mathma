"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-field";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { createTopic, deleteTopic, updateTopic } from "@/lib/admin/actions/taxonomy";
import { LEVELS, type Level } from "@/lib/constants";
import type { Topic } from "@/types/document";

export interface TopicManagerProps {
  locale: Locale;
  dict: Dictionary;
  topics: Topic[];
}

interface TopicDraft {
  id: string | null;
  slug: string;
  level: Level;
  titleAr: string;
  titleFr: string;
  descriptionAr: string;
  descriptionFr: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_DRAFT: TopicDraft = {
  id: null,
  slug: "",
  level: "1AC",
  titleAr: "",
  titleFr: "",
  descriptionAr: "",
  descriptionFr: "",
  sortOrder: 0,
  isActive: true,
};

export function TopicManager({ locale, dict, topics }: TopicManagerProps) {
  const t = dict.admin.topics;
  const [levelFilter, setLevelFilter] = useState<Level | "">("");
  const [draft, setDraft] = useState<TopicDraft | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const visible = topics
    .filter((topic) => !levelFilter || topic.level === levelFilter)
    .sort((a, b) => (a.level === b.level ? a.sortOrder - b.sortOrder : a.level.localeCompare(b.level)));

  function openCreate() {
    setError(null);
    setNotice(null);
    setDraft({ ...EMPTY_DRAFT, level: levelFilter || "1AC" });
  }

  function openEdit(topic: Topic) {
    setError(null);
    setNotice(null);
    setDraft({
      id: topic.id,
      slug: topic.slug,
      level: topic.level,
      titleAr: topic.titleAr,
      titleFr: topic.titleFr,
      descriptionAr: topic.descriptionAr ?? "",
      descriptionFr: topic.descriptionFr ?? "",
      sortOrder: topic.sortOrder,
      isActive: topic.isActive,
    });
  }

  function submit() {
    if (!draft) return;
    setError(null);
    setNotice(null);
    const payload = {
      slug: draft.slug.trim(),
      level: draft.level,
      titleAr: draft.titleAr.trim(),
      titleFr: draft.titleFr.trim(),
      descriptionAr: draft.descriptionAr.trim() || null,
      descriptionFr: draft.descriptionFr.trim() || null,
      sortOrder: Number(draft.sortOrder) || 0,
      isActive: draft.isActive,
    };
    const editingId = draft.id;
    startTransition(async () => {
      const result = editingId ? await updateTopic(editingId, payload) : await createTopic(payload);
      if (!result.ok) {
        if (result.error === "conflict") setError(t.slugTaken);
        else if (result.error === "invalid_input") setError(t.saveFailed);
        else setError(t.saveFailed);
        return;
      }
      setNotice(editingId ? t.updatedOk : t.createdOk);
      setDraft(null);
    });
  }

  function handleDelete(id: string) {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      const result = await deleteTopic(id);
      if (!result.ok) {
        setError(t.saveFailed);
        return;
      }
      setNotice(t.deletedOk);
    });
  }

  return (
    <div className="space-y-5">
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

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-card sm:flex-row sm:items-end sm:justify-between">
        <FormField id="topic-level-filter" label={t.filterLevel} className="sm:w-56">
          <Select
            id="topic-level-filter"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as Level | "")}
          >
            <option value="">{t.allLevels}</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {dict.levels[l]}
              </option>
            ))}
          </Select>
        </FormField>
        <Button type="button" variant="primary" onClick={openCreate} disabled={isPending}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          {t.add}
        </Button>
      </div>

      {draft ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="rounded-2xl border border-turquoise-200 bg-white p-5 shadow-card"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-navy-900">{draft.id ? t.edit : t.add}</h2>
            <button
              type="button"
              onClick={() => setDraft(null)}
              aria-label={t.cancel}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <FormField id="topic-slug" label={t.slug} required hint={t.slugHint}>
              <Input
                id="topic-slug"
                dir="ltr"
                required
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                minLength={2}
                maxLength={80}
              />
            </FormField>
            <FormField id="topic-level" label={t.level} required>
              <Select
                id="topic-level"
                value={draft.level}
                onChange={(e) => setDraft({ ...draft, level: e.target.value as Level })}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {dict.levels[l]}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField id="topic-title-ar" label={t.titleAr} required>
              <Input id="topic-title-ar" dir="rtl" required value={draft.titleAr} onChange={(e) => setDraft({ ...draft, titleAr: e.target.value })} />
            </FormField>
            <FormField id="topic-title-fr" label={t.titleFr} required>
              <Input id="topic-title-fr" dir="ltr" required value={draft.titleFr} onChange={(e) => setDraft({ ...draft, titleFr: e.target.value })} />
            </FormField>
            <FormField id="topic-desc-ar" label={t.descriptionAr}>
              <Textarea id="topic-desc-ar" dir="rtl" rows={2} value={draft.descriptionAr} onChange={(e) => setDraft({ ...draft, descriptionAr: e.target.value })} />
            </FormField>
            <FormField id="topic-desc-fr" label={t.descriptionFr}>
              <Textarea id="topic-desc-fr" dir="ltr" rows={2} value={draft.descriptionFr} onChange={(e) => setDraft({ ...draft, descriptionFr: e.target.value })} />
            </FormField>
            <FormField id="topic-order" label={t.sortOrder}>
              <Input
                id="topic-order"
                type="number"
                dir="ltr"
                min={0}
                max={999}
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
              />
            </FormField>
            <label className="flex items-end gap-2 pb-2 text-sm font-semibold text-navy-900">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                className="h-4 w-4 rounded border-navy-300 text-turquoise-600 focus:ring-turquoise-500"
              />
              {t.active}
            </label>
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setDraft(null)} disabled={isPending}>
              {t.cancel}
            </Button>
            <Button type="submit" variant="primary" isLoading={isPending}>
              {t.save}
            </Button>
          </div>
        </form>
      ) : null}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-8 text-center">
          <p className="text-base font-bold text-navy-900">{t.empty}</p>
          <p className="mt-1 text-sm text-ink-muted">{t.emptyHint}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted text-xs font-bold uppercase tracking-wide text-ink-muted">
                <th scope="col" className="px-4 py-3 text-start">{t.colTopic}</th>
                <th scope="col" className="px-4 py-3 text-start">{t.colLevel}</th>
                <th scope="col" className="px-4 py-3 text-start">{t.colOrder}</th>
                <th scope="col" className="px-4 py-3 text-start">{t.colActive}</th>
                <th scope="col" className="px-4 py-3 text-start">{t.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((topic) => (
                <tr key={topic.id} className="border-b border-border last:border-0 hover:bg-surface-muted/50">
                  <td className="px-4 py-3">
                    <p className="font-bold text-navy-900">{locale === "ar" ? topic.titleAr : topic.titleFr}</p>
                    <p className="font-mono text-xs text-ink-soft" dir="ltr">{topic.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="navy">{topic.level}</Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-ink-muted">{topic.sortOrder}</td>
                  <td className="px-4 py-3">
                    {topic.isActive ? <Badge variant="success">{t.activeYes}</Badge> : <Badge variant="neutral">{t.activeNo}</Badge>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button type="button" size="sm" variant="outline" onClick={() => openEdit(topic)} disabled={isPending}>
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        {t.edit}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(topic.id)}
                        disabled={isPending}
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        {t.delete}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
