import * as React from "react";

import { cn } from "@/lib/utils";

/** Neutral empty-state block with an optional icon and action. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-surface px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <div aria-hidden="true" className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-turquoise-50 text-turquoise-600">
          {icon}
        </div>
      ) : null}
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
