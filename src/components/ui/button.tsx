import * as React from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-offset-2 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-navy-900 text-white shadow-sm hover:bg-navy-800 hover:shadow-md focus-visible:ring-navy-700",
  secondary:
    "bg-turquoise-500 text-white shadow-sm hover:bg-turquoise-600 hover:shadow-md focus-visible:ring-turquoise-500",
  outline:
    "border border-navy-200 bg-white text-navy-900 hover:border-navy-300 hover:bg-navy-50 focus-visible:ring-navy-500",
  ghost: "text-navy-800 hover:bg-navy-50 focus-visible:ring-navy-500",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export interface ButtonVariantProps {
  variant?: Variant;
  size?: Size;
}

export function buttonVariants({ variant = "primary", size = "md" }: ButtonVariantProps = {}): string {
  return cn(base, variants[variant], sizes[size]);
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
  isLoading?: boolean;
}

/** Accessible button with consistent variants and a built-in loading state. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", isLoading = false, disabled, children, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : null}
      {children}
    </button>
  );
});
