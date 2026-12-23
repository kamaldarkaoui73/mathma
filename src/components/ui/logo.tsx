import { Sigma } from "lucide-react";

import { cn } from "@/lib/utils";

export interface LogoProps {
  /** Accessible label; defaults to the brand name. */
  label?: string;
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: { box: "h-8 w-8 rounded-lg", icon: "h-4 w-4", text: "text-lg" },
  md: { box: "h-10 w-10 rounded-xl", icon: "h-5 w-5", text: "text-xl" },
  lg: { box: "h-12 w-12 rounded-2xl", icon: "h-6 w-6", text: "text-2xl" },
} as const;

/** Mathma brand mark: a rounded navy tile with a turquoise sigma glyph. */
export function Logo({ label = "Mathma", variant = "dark", size = "md", className }: LogoProps) {
  const s = sizes[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center bg-navy-900 text-turquoise-400 shadow-sm",
          s.box,
        )}
      >
        <Sigma className={s.icon} strokeWidth={2.25} />
        <span className="absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-turquoise-500" />
      </span>
      <span
        className={cn(
          "font-latin font-extrabold tracking-tight",
          s.text,
          variant === "light" ? "text-white" : "text-navy-900",
        )}
      >
        {label}
      </span>
    </span>
  );
}
