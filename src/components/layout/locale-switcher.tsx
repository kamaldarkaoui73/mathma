"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

import { locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

export interface LocaleSwitcherProps {
  current: Locale;
  labels: { ar: string; fr: string; label: string };
  compact?: boolean;
}

/**
 * Switches the locale segment of the current URL while preserving the rest of
 * the path and query string. E.g. `/ar/student/lessons?level=1AC` → `/fr/student/lessons?level=1AC`.
 *
 * Uses a full page navigation on purpose: `<html lang dir>` are rendered by the
 * root layout from the `x-mathma-locale` request header (set by middleware), and
 * a client-side `router.replace` does not re-render that root layout — the text
 * would change while `dir`/`lang` stayed stale until a manual reload.
 */
export function LocaleSwitcher({ current, labels, compact = false }: LocaleSwitcherProps) {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  function switchTo(target: Locale) {
    if (target === current || navigating) return;
    const segments = (pathname ?? "/").split("/");
    // segments[0] is "", segments[1] is the current locale
    segments[1] = target;
    const next = segments.join("/") || `/${target}`;
    const search = typeof window !== "undefined" ? window.location.search : "";
    setNavigating(true);
    // Full navigation so the server re-renders <html lang dir> for the new locale.
    window.location.assign(`${next}${search}`);
  }

  return (
    <div
      role="group"
      aria-label={labels.label}
      className={cn(
        "inline-flex items-center rounded-full border border-navy-200 bg-white p-0.5",
        navigating && "opacity-60",
      )}
    >
      {locales.map((locale) => {
        const active = locale === current;
        return (
          <button
            key={locale}
            type="button"
            onClick={() => switchTo(locale)}
            aria-pressed={active}
            disabled={navigating}
            lang={locale}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-bold transition-colors sm:px-3",
              active ? "bg-navy-900 text-white shadow-sm" : "text-navy-700 hover:bg-navy-50",
              compact && "px-2",
            )}
          >
            {labels[locale]}
          </button>
        );
      })}
    </div>
  );
}
