import Link from "next/link";
import * as React from "react";

import { buttonVariants, type ButtonVariantProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement>, ButtonVariantProps {
  href: string;
}

/** A link styled as a button — for navigation actions. Uses next/link for internal routes. */
export function ButtonLink({ href, variant, size, className, children, ...props }: ButtonLinkProps) {
  const isExternal = /^(https?:|mailto:|tel:)/.test(href);
  const classes = cn(buttonVariants({ variant, size }), className);

  if (isExternal) {
    return (
      <a href={href} className={classes} rel="noopener noreferrer" target="_blank" {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
