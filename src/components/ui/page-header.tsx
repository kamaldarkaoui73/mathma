import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

export interface BreadcrumbsProps {
  locale: Locale;
  items: { label: string; href?: string }[];
}

export function Breadcrumbs({ locale, items }: BreadcrumbsProps) {
  const dict = getDictionary(locale);
  return (
    <nav aria-label={dict.common.breadcrumb} className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-ink-muted">
        <li>
          <Link href={`/${locale}`} className="rounded transition-colors hover:text-navy-900">
            {dict.common.home}
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="text-ink-soft">
              /
            </span>
            {item.href ? (
              <Link href={item.href} className="rounded transition-colors hover:text-navy-900">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-navy-900">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Placeholder page header used by the student/teacher/admin stub routes. */
export function PageHeader({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <div className="space-y-4">
      {badge ? (
        <span className="inline-flex items-center rounded-full bg-turquoise-50 px-3 py-1 text-xs font-bold text-turquoise-700 ring-1 ring-inset ring-turquoise-200">
          {badge}
        </span>
      ) : null}
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">{title}</h1>
      <p className="max-w-2xl text-base leading-relaxed text-ink-muted">{description}</p>
    </div>
  );
}

export function BackHomeLink({ locale, label }: { locale: Locale; label: string }) {
  return (
    <Link href={`/${locale}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
      {label}
    </Link>
  );
}
