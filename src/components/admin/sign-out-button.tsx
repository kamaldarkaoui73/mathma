"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { signOutAdmin } from "@/lib/admin/actions/auth";

/** Signs the current user out, then redirects to the admin login page. */
export function SignOutButton({ locale, label }: { locale: Locale; label: string }) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await signOutAdmin();
      window.location.href = `/${locale}/admin/login`;
    });
  }

  return (
    <Button variant="outline" onClick={handleClick} isLoading={isPending}>
      {label}
    </Button>
  );
}
