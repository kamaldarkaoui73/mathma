import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SetupPanel } from "@/components/admin/setup-panel";
import { LoginForm } from "@/components/admin/login-form";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { checkAdmin } from "@/lib/auth/admin";
import { resolveLocale } from "@/i18n/server";
import { getDictionary } from "@/i18n/dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  return { title: getDictionary(locale).admin.login.title, robots: { index: false, follow: false } };
}

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const configured = isSupabaseConfigured();

  // Already an admin → go straight to the dashboard.
  if (configured) {
    const admin = await checkAdmin();
    if (admin.ok) redirect(`/${locale}/admin`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href={`/${locale}`} aria-label="Mathma" className="rounded-xl">
            <Logo size="sm" />
          </Link>
          <LocaleSwitcher current={locale} labels={{ ...dict.localeSwitcher }} compact />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4 py-12 sm:px-6">
        {!configured ? (
          <div className="w-full space-y-6">
            <div className="mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800">
              {dict.admin.notConfigured}
            </div>
            <LoginCardTitleless dict={dict} />
            <div className="mx-auto max-w-md opacity-60">
              <LoginForm locale={locale} dict={dict.admin} configured={false} />
            </div>
            <SetupPanel locale={locale} />
          </div>
        ) : (
          <Card className="w-full max-w-md p-6 sm:p-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-turquoise-400">
              <ShieldCheck aria-hidden="true" className="h-6 w-6" />
            </span>
            <h1 className="mt-5 text-xl font-extrabold text-navy-900">{dict.admin.login.title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{dict.admin.login.subtitle}</p>
            <div className="mt-6">
              <LoginForm locale={locale} dict={dict.admin} configured />
            </div>
            <Link href={`/${locale}`} className="mt-6 inline-block text-sm font-semibold text-turquoise-700 hover:text-turquoise-800">
              {dict.admin.login.backHome}
            </Link>
          </Card>
        )}
      </main>
    </div>
  );
}

function LoginCardTitleless({ dict }: { dict: ReturnType<typeof getDictionary> }) {
  return (
    <div className="mx-auto max-w-md text-center">
      <h1 className="text-xl font-extrabold text-navy-900">{dict.admin.login.title}</h1>
      <p className="mt-1.5 text-sm text-ink-muted">{dict.admin.login.subtitle}</p>
    </div>
  );
}
