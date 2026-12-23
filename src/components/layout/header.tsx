"use client";

import { GraduationCap, Menu, Presentation, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { ButtonLink } from "@/components/ui/button-link";
import { Logo } from "@/components/ui/logo";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

export interface HeaderProps {
  locale: Locale;
  dict: {
    nav: {
      home: string;
      student: string;
      teacher: string;
      admin: string;
      openMenu: string;
      closeMenu: string;
      menu: string;
      skipToContent: string;
    };
    localeSwitcher: { label: string; ar: string; fr: string };
    brand: { name: string };
  };
}

export function Header({ locale, dict }: HeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `/${locale}`, label: dict.nav.home, icon: null },
    { href: `/${locale}/student`, label: dict.nav.student, icon: GraduationCap },
    { href: `/${locale}/teacher`, label: dict.nav.teacher, icon: Presentation },
  ] as const;

  function isActive(href: string): boolean {
    if (href === `/${locale}`) return pathname === `/${locale}`;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        {dict.nav.skipToContent}
      </a>
      <div className="mathma-container flex h-16 items-center justify-between gap-4">
        <Link href={`/${locale}`} aria-label={dict.brand.name} className="rounded-xl">
          <Logo size="md" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label={dict.nav.menu} className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                isActive(href)
                  ? "bg-navy-50 text-navy-900"
                  : "text-ink-muted hover:bg-surface-muted hover:text-navy-900",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher
            current={locale}
            labels={{ ...dict.localeSwitcher }}
            compact
          />
          <ButtonLink href={`/${locale}/admin`} size="sm" variant="outline" className="hidden sm:inline-flex">
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            {dict.nav.admin}
          </ButtonLink>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200 text-navy-900 transition-colors hover:bg-navy-50 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div id="mobile-menu" className="border-t border-border bg-white md:hidden">
          <nav aria-label={dict.nav.menu} className="mathma-container flex flex-col gap-1 py-4">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-3 text-base font-semibold transition-colors",
                  isActive(href) ? "bg-navy-50 text-navy-900" : "text-ink-muted hover:bg-surface-muted hover:text-navy-900",
                )}
              >
                {Icon ? <Icon aria-hidden="true" className="h-5 w-5 text-turquoise-600" /> : null}
                {label}
              </Link>
            ))}
            <Link
              href={`/${locale}/admin`}
              className="mt-2 flex items-center gap-3 rounded-xl border border-navy-200 px-3 py-3 text-base font-semibold text-navy-900"
            >
              <ShieldCheck aria-hidden="true" className="h-5 w-5 text-turquoise-600" />
              {dict.nav.admin}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
