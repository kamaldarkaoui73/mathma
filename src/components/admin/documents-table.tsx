"use client";

import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { deleteDocument, setDocumentStatus } from "@/lib/admin/actions/documents";
import { categoryLabel } from "@/lib/constants";
import { localizeDocument, type DocumentRecord, type Topic } from "@/types/document";

export interface DocumentsTableProps {
  locale: Locale;
  dict: Dictionary;
  documents: DocumentRecord[];
  topics: Topic[];
}

/**
 * Documents management table (desktop table + mobile stacked cards).
 * Security comes from the server actions (`requireAdmin()`), not from this UI.
 */
export function DocumentsTable({ locale, dict, documents, topics }: DocumentsTableProps) {
  const router = useRouter();
  const t = dict.admin.documents;
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);

  const topicName = (id: string | null): string | null => {
    if (!id) return null;
    const topic = topics.find((x) => x.id === id);
    if (!topic) return null;
    return locale === "ar" ? topic.titleAr : topic.titleFr;
  };

  function handleToggle(doc: DocumentRecord) {
    setError(null);
    setNotice(null);
    setPendingId(doc.id);
    startTransition(async () => {
      const next = doc.status === "published" ? "draft" : "published";
      const result = await setDocumentStatus(doc.id, next);
      setPendingId(null);
      if (!result.ok) {
        setError(t.actionFailed);
        return;
      }
      setNotice(next === "published" ? t.publishedOk : t.unpublishedOk);
      router.refresh();
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setError(null);
    setNotice(null);
    setPendingId(target.id);
    startTransition(async () => {
      const result = await deleteDocument(target.id);
      setPendingId(null);
      setDeleteTarget(null);
      if (!result.ok) {
        setError(t.actionFailed);
        router.refresh();
        return;
      }
      setNotice(t.deletedOk);
      router.refresh();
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

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-white shadow-card lg:block">
        <table className="w-full min-w-[900px] text-start text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-start text-xs font-bold uppercase tracking-wide text-ink-muted">
              <th scope="col" className="px-4 py-3 text-start">{t.colTitle}</th>
              <th scope="col" className="px-4 py-3 text-start">{t.colLevel}</th>
              <th scope="col" className="px-4 py-3 text-start">{t.colLanguage}</th>
              <th scope="col" className="px-4 py-3 text-start">{t.colCategory}</th>
              <th scope="col" className="px-4 py-3 text-start">{t.colStatus}</th>
              <th scope="col" className="px-4 py-3 text-start">{t.colAccess}</th>
              <th scope="col" className="px-4 py-3 text-start">{t.colActions}</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => {
              const localized = localizeDocument(doc, locale);
              const busy = pendingId === doc.id && isPending;
              const topic = topicName(doc.topicId);
              return (
                <tr key={doc.id} className="border-b border-border last:border-0 hover:bg-surface-muted/50">
                  <td className="px-4 py-3">
                    <p className="max-w-xs font-bold text-navy-900">{localized.title}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-soft">
                      {topic ?? t.noTopic} · {doc.academicYear}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="navy">{doc.level}</Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{dict.languages[doc.language]}</td>
                  <td className="px-4 py-3 text-ink-muted">{categoryLabel(dict.sections, doc.categorySlug)}</td>
                  <td className="px-4 py-3">
                    {doc.status === "published" ? (
                      <Badge variant="success">{t.statusPublished}</Badge>
                    ) : (
                      <Badge variant="warning">{t.statusDraft}</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {doc.isFree ? t.accessFree : `${t.accessPaid} · ${doc.priceMad ?? 0}`}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/${locale}/admin/documents/${doc.id}/edit`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50"
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        {t.edit}
                      </Link>
                      <Button size="sm" variant="outline" onClick={() => handleToggle(doc)} isLoading={busy} disabled={busy}>
                        {doc.status === "published" ? (
                          <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                        ) : (
                          <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                        )}
                        {doc.status === "published" ? t.unpublish : t.publish}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteTarget(doc)}
                        disabled={busy}
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        {t.delete}
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-3 lg:hidden">
        {documents.map((doc) => {
          const localized = localizeDocument(doc, locale);
          const busy = pendingId === doc.id && isPending;
          const topic = topicName(doc.topicId);
          return (
            <li key={doc.id} className="rounded-2xl border border-border bg-white p-4 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold text-navy-900">{localized.title}</p>
                {doc.status === "published" ? (
                  <Badge variant="success">{t.statusPublished}</Badge>
                ) : (
                  <Badge variant="warning">{t.statusDraft}</Badge>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant="navy">{doc.level}</Badge>
                <Badge variant="turquoise">{dict.languages[doc.language]}</Badge>
                <Badge variant="neutral">{categoryLabel(dict.sections, doc.categorySlug)}</Badge>
              </div>
              <p className="mt-2 text-xs text-ink-soft">
                {topic ?? t.noTopic} · {doc.academicYear} · {doc.isFree ? t.accessFree : t.accessPaid}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/${locale}/admin/documents/${doc.id}/edit`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-3 text-xs font-semibold text-navy-900"
                >
                  <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                  {t.edit}
                </Link>
                <Button size="sm" variant="outline" onClick={() => handleToggle(doc)} isLoading={busy} disabled={busy}>
                  {doc.status === "published" ? t.unpublish : t.publish}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => setDeleteTarget(doc)}
                  disabled={busy}
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                  {t.delete}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Delete confirmation */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
            <h2 id="delete-dialog-title" className="text-lg font-extrabold text-navy-900">
              {t.deleteConfirmTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t.deleteConfirmBody}</p>
            <p className="mt-4 rounded-xl bg-surface-muted px-3 py-2 text-sm font-semibold text-navy-900">
              {localizeDocument(deleteTarget, locale).title}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={isPending}>
                {t.cancel}
              </Button>
              <Button variant="danger" onClick={confirmDelete} isLoading={isPending}>
                <Trash2 aria-hidden="true" className="h-4 w-4" />
                {t.deleteConfirmAction}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
