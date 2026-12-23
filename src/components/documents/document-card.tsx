import { CalendarDays, Download, FileText, Languages, Layers } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { formatFileSize, formatPrice } from "@/lib/documents/format";
import { categoryLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { localizeDocument, type DocumentRecord } from "@/types/document";

type CardDocument = Pick<
  DocumentRecord,
  | "title"
  | "description"
  | "level"
  | "language"
  | "categorySlug"
  | "academicYear"
  | "fileSizeBytes"
  | "isFree"
  | "priceMad"
  | "status"
> &
  Partial<Pick<DocumentRecord, "titleAr" | "titleFr" | "descriptionAr" | "descriptionFr">>;

export interface DocumentCardProps {
  document: CardDocument;
  locale: Locale;
  /** URL to download via the route handler. When absent the button is disabled. */
  downloadHref?: string;
  /** Optional handler (kept for backwards compatibility). */
  onDownload?: () => void;
  className?: string;
}

/**
 * Professional document card. Displays the full educational metadata:
 * level, language, category, academic year, free/paid state and file size.
 * Localizes the title/description with a safe fallback chain.
 */
export function DocumentCard({ document, locale, downloadHref, onDownload, className }: DocumentCardProps) {
  const dict = getDictionary(locale);
  const t = dict.documentCard;
  const price = formatPrice(document.priceMad, locale);
  const size = formatFileSize(document.fileSizeBytes, locale);
  const category = categoryLabel(dict.sections, document.categorySlug);
  const localized = localizeDocument(
    {
      title: document.title,
      description: document.description,
      titleAr: document.titleAr ?? null,
      titleFr: document.titleFr ?? null,
      descriptionAr: document.descriptionAr ?? null,
      descriptionFr: document.descriptionFr ?? null,
    },
    locale,
  );

  return (
    <Card interactive className={cn("flex flex-col overflow-hidden", className)}>
      {/* Thumbnail area (placeholder until real thumbnails are available) */}
      <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-navy-50 via-white to-turquoise-50">
        <div aria-hidden="true" className="bg-grid-soft absolute inset-0 opacity-60" />
        <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-navy-800 shadow-card">
          <FileText className="h-7 w-7" aria-hidden="true" />
        </span>

        <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="navy">{document.level}</Badge>
          <Badge variant="turquoise">{dict.languages[document.language]}</Badge>
        </div>

        {document.status !== "published" ? (
          <div className="absolute end-3 top-3">
            <Badge variant="warning">{t.draft}</Badge>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-turquoise-600">{category}</p>
        <h3 className="text-balance text-base font-bold leading-snug text-navy-900">{localized.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">{localized.description}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-ink-muted">
          <div className="flex items-center gap-1.5">
            <Layers aria-hidden="true" className="h-3.5 w-3.5 text-ink-soft" />
            <dt className="sr-only">{t.level}</dt>
            <dd>{dict.levels[document.level]}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Languages aria-hidden="true" className="h-3.5 w-3.5 text-ink-soft" />
            <dt className="sr-only">{t.language}</dt>
            <dd>{dict.languages[document.language]}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 text-ink-soft" />
            <dt className="sr-only">{t.year}</dt>
            <dd className="tabular-nums" dir="ltr">
              {document.academicYear}
            </dd>
          </div>
          {size ? (
            <div className="flex items-center gap-1.5">
              <FileText aria-hidden="true" className="h-3.5 w-3.5 text-ink-soft" />
              <dt className="sr-only">PDF</dt>
              <dd className="tabular-nums">{size}</dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          {document.isFree ? (
            <Badge variant="success">{t.free}</Badge>
          ) : (
            <Badge variant="turquoise">
              {t.price}: {price ?? "—"}
            </Badge>
          )}
          {downloadHref && document.status === "published" ? (
            <a
              href={downloadHref}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-navy-900 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
              aria-label={`${t.download}: ${localized.title}`}
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              {t.download}
            </a>
          ) : (
            <Button
              size="sm"
              variant="primary"
              onClick={onDownload}
              disabled={!onDownload}
              aria-label={`${t.download}: ${localized.title}`}
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              {t.download}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
