import { Database, KeyRound, TerminalSquare } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

/**
 * Shown whenever Supabase env vars are missing. No fake data, no fake actions —
 * only the exact credentials and steps required to enable the dashboard.
 */
export function SetupPanel({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).admin.setup;

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-turquoise-400">
          <KeyRound aria-hidden="true" className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">{t.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t.description}</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-border bg-surface-muted p-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
          <Database aria-hidden="true" className="h-4 w-4 text-turquoise-600" />
          {t.envTitle}
        </h3>
        <ul className="mt-3 space-y-2 font-mono text-xs text-navy-800" dir="ltr">
          <li className="rounded-lg bg-white px-3 py-2 ring-1 ring-border">NEXT_PUBLIC_SUPABASE_URL</li>
          <li className="rounded-lg bg-white px-3 py-2 ring-1 ring-border">NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
          <li className="rounded-lg bg-white px-3 py-2 ring-1 ring-border">NEXT_PUBLIC_SITE_URL</li>
        </ul>
        <p className="mt-3 text-xs text-ink-soft">{t.envService}</p>
      </div>

      <div className="mt-6">
        <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
          <TerminalSquare aria-hidden="true" className="h-4 w-4 text-turquoise-600" />
          {t.stepsTitle}
        </h3>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm leading-relaxed text-ink-muted">
          <li>{t.step1}</li>
          <li>{t.step2}</li>
          <li>{t.step3}</li>
          <li>{t.step4}</li>
        </ol>
      </div>

      <p className="mt-6 text-xs text-ink-soft">{t.docsNote}</p>
    </Card>
  );
}
