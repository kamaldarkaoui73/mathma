import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { SetupPanel } from "@/components/admin/setup-panel";
import { checkAdmin } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { resolveLocale } from "@/i18n/server";
import { getDictionary } from "@/i18n/dictionary";
import { SignOutButton } from "@/components/admin/sign-out-button";

// Admin pages depend on the auth session and live data — always render per request.
export const dynamic = "force-dynamic";

/**
 * Guard for every /admin page. Authorization is read from the protected
 * `public.profiles.role` column via `checkAdmin()` — never from user_metadata.
 */
export default async function AdminDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const configured = isSupabaseConfigured();

  if (!configured) {
    return (
      <div className="min-h-screen bg-surface-muted">
        <div className="mathma-container py-10 sm:py-14">
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
            {dict.admin.notConfigured}
          </div>
          <SetupPanel locale={locale} />
        </div>
      </div>
    );
  }

  const admin = await checkAdmin();

  if (!admin.ok && admin.reason === "unauthenticated") {
    redirect(`/${locale}/admin/login`);
  }

  if (!admin.ok && admin.reason === "forbidden") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted px-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 text-center shadow-card sm:p-8">
          <h1 className="text-xl font-extrabold text-navy-900">{dict.admin.noAccess.title}</h1>
          <p className="mt-2 text-sm text-ink-muted">{dict.admin.noAccess.description}</p>
          <div className="mt-6 flex justify-center">
            <SignOutButton locale={locale} label={dict.admin.noAccess.logout} />
          </div>
        </div>
      </div>
    );
  }

  if (!admin.ok) {
    // "unavailable" (DB/profile lookup failed) — never fake a dashboard.
    return (
      <div className="min-h-screen bg-surface-muted">
        <div className="mathma-container py-10 sm:py-14">
          <SetupPanel locale={locale} />
        </div>
      </div>
    );
  }

  return (
    <AdminShell
      locale={locale}
      dict={dict.admin}
      localeLabels={{ ...dict.localeSwitcher }}
      email={admin.email}
    >
      {children}
    </AdminShell>
  );
}
