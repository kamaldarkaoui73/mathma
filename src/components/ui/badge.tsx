import * as React from "react";

import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "navy" | "turquoise" | "neutral" | "outline" | "success" | "warning";
}

const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
  navy: "bg-navy-900 text-white",
  turquoise: "bg-turquoise-50 text-turquoise-700 ring-1 ring-inset ring-turquoise-200",
  neutral: "bg-surface-subtle text-ink-muted ring-1 ring-inset ring-border",
  outline: "border border-navy-200 text-navy-800",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
  warning: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200",
};

export function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
