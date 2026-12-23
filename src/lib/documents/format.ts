/**
 * Locale-aware formatting helpers for documents (prices, file sizes, dates).
 */
import { localeTags, type Locale } from "@/i18n/config";
import { PRICE_CURRENCY } from "@/lib/constants";

export function formatPrice(priceMad: number | null, locale: Locale): string | null {
  if (priceMad === null) return null;
  return new Intl.NumberFormat(localeTags[locale], {
    style: "currency",
    currency: PRICE_CURRENCY,
    maximumFractionDigits: 2,
  }).format(priceMad);
}

export function formatFileSize(bytes: number | null, locale: Locale): string | null {
  if (bytes === null || bytes < 0) return null;
  const units = ["B", "KB", "MB", "GB"] as const;
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const formatted = new Intl.NumberFormat(localeTags[locale], {
    maximumFractionDigits: unitIndex === 0 ? 0 : 1,
  }).format(value);
  return `${formatted} ${units[unitIndex]}`;
}

export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(localeTags[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(iso));
}

/** Turns a title into a safe storage object name (keeps Arabic/French letters). */
export function toStorageFileName(title: string, extension = "pdf"): string {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .toLowerCase();
  return `${base || "document"}.${extension}`;
}
