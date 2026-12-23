import { CheckCircle2, FileText, FilePenLine } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import type { AdminStats } from "@/lib/documents/queries";
import { cn } from "@/lib/utils";

export function StatsCards({ stats, locale }: { stats: AdminStats; locale: Locale }) {
  const t = getDictionary(locale).admin.stats;
  const items = [
    { label: t.total, value: stats.total, hint: t.totalHint, icon: FileText, accent: "bg-navy-900 text-turquoise-400" },
    { label: t.published, value: stats.published, hint: t.publishedHint, icon: CheckCircle2, accent: "bg-turquoise-500 text-white" },
    { label: t.drafts, value: stats.drafts, hint: t.draftsHint, icon: FilePenLine, accent: "bg-amber-100 text-amber-700" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink-muted">{item.label}</p>
                <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">{item.value}</p>
              </div>
              <span className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl", item.accent)}>
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-3 text-xs text-ink-soft">{item.hint}</p>
          </Card>
        );
      })}
    </div>
  );
}
