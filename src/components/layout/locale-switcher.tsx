"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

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
 */
export function LocaleSwitcher({ current, labels, compact = false }: LocaleSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function switchTo(target: Locale) {
    if (target === current) return;
    const segments = (pathname ?? "/").split("/");
    // segments[0] is "", segments[1] is the current locale
    segments[1] = target;
    const next = segments.join("/") || `/${target}`;
    const search = typeof window !== "undefined" ? window.location.search : "";
    startTransition(() => router.replace(`${next}${search}`));
  }

  return (
    <div
      role="group"
      aria-label={labels.label}
      className={cn(
        "inline-flex items-center rounded-full border border-navy-200 bg-white p-0.5",
        isPending && "opacity-60",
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
