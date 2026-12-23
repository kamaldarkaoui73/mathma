"use client";

import {
  BookOpen,
  FilePlus2,
  Files,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import type { Locale } from "@/i18n/config";
import type { AdminDictionary } from "@/i18n/admin-dict";
import { signOutAdmin } from "@/lib/admin/actions/auth";
import { cn } from "@/lib/utils";

export interface AdminShellProps {
  locale: Locale;
  dict: AdminDictionary;
  localeLabels: { label: string; ar: string; fr: string };
  email: string | null;
  children: React.ReactNode;
}

export function AdminShell({ locale, dict, localeLabels, email, children }: AdminShellProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const base = `/${locale}/admin`;
  const links = [
    { href: base, label: dict.nav.dashboard, icon: LayoutDashboard, exact: true },
    { href: `${base}/documents`, label: dict.nav.documents, icon: Files, exact: false },
    { href: `${base}/documents/new`, label: dict.nav.newDocument, icon: FilePlus2, exact: true },
    { href: `${base}/categories`, label: dict.nav.categories, icon: FolderTree, exact: false },
    { href: `${base}/topics`, label: dict.nav.topics, icon: BookOpen, exact: false },
  ];

  function isActive(href: string, exact: boolean): boolean {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleLogout() {
    startTransition(async () => {
      await signOutAdmin();
      window.location.href = `/${locale}/admin/login`;
    });
  }

  const nav = (
    <nav aria-label={dict.nav.menu} className="flex flex-1 flex-col gap-1">
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = isActive(href, exact);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
              active ? "bg-navy-900 text-white" : "text-ink-muted hover:bg-surface-muted hover:text-navy-900",
            )}
          >
            <Icon aria-hidden="true" className={cn("h-4 w-4", active ? "text-turquoise-400" : "text-ink-soft")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface-muted">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200 text-navy-900 lg:hidden"
              aria-expanded={open}
              aria-controls="admin-mobile-nav"
              aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </button>
            <Link href={`/${locale}`} className="rounded-xl" aria-label={dict.backHome}>
              <Logo size="sm" />
            </Link>
            <span className="hidden rounded-full bg-turquoise-50 px-2.5 py-0.5 text-xs font-bold text-turquoise-700 ring-1 ring-inset ring-turquoise-200 sm:inline-flex">
              {dict.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <LocaleSwitcher current={locale} labels={localeLabels} compact />
            <Button size="sm" variant="outline" onClick={handleLogout} isLoading={isPending} className="hidden sm:inline-flex">
              {!isPending ? <LogOut aria-hidden="true" className="h-4 w-4" /> : null}
              {dict.nav.logout}
            </Button>
          </div>
        </div>

        {/* Mobile nav */}
        {open ? (
          <div id="admin-mobile-nav" className="border-t border-border bg-white px-4 py-3 lg:hidden">
            {nav}
            <div className="mt-3 border-t border-border pt-3 text-xs text-ink-muted">
              {email ? (
                <p>
                  {dict.nav.signedInAs}: <span className="font-semibold text-navy-900" dir="ltr">{email}</span>
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </header>

      <div className="mx-auto flex max-w-[1400px] gap-6 px-4 py-6 sm:px-6">
        {/* Desktop sidebar */}
        <aside className="sticky top-20 hidden h-fit w-60 shrink-0 flex-col gap-3 lg:flex">
          <div className="rounded-2xl border border-border bg-white p-3 shadow-card">
            {nav}
            <div className="mt-3 border-t border-border px-3 pt-3">
              {email ? (
                <p className="truncate text-xs text-ink-muted">
                  {dict.nav.signedInAs}
                  <span className="mt-0.5 block truncate font-semibold text-navy-900" dir="ltr">
                    {email}
                  </span>
                </p>
              ) : null}
              <Button size="sm" variant="ghost" onClick={handleLogout} isLoading={isPending} className="mt-2 w-full justify-start">
                {!isPending ? <LogOut aria-hidden="true" className="h-4 w-4" /> : null}
                {dict.nav.logout}
              </Button>
            </div>
          </div>
          <Link
            href={`/${locale}`}
            className="rounded-xl border border-border bg-white px-4 py-2.5 text-center text-sm font-semibold text-navy-800 shadow-card transition-colors hover:border-turquoise-200 hover:text-turquoise-700"
          >
            {dict.nav.viewSite}
          </Link>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
