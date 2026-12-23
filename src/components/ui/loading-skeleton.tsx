import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Loading placeholder for cards and lists. Server-rendered shell that can be
 * dropped into `loading.tsx` files.
 */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-xl bg-navy-100/70", className)} {...props} />;
}

export function DocumentGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-border bg-surface p-5 shadow-card">
          <Skeleton className="mb-4 h-36 w-full" />
          <Skeleton className="mb-2 h-4 w-1/3" />
          <Skeleton className="mb-2 h-5 w-4/5" />
          <Skeleton className="mb-4 h-4 w-full" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}
