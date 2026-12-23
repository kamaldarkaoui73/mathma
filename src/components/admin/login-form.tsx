"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-field";
import type { Locale } from "@/i18n/config";
import type { AdminDictionary } from "@/i18n/admin-dict";
import { getValidationMessage } from "@/i18n/validation-messages";
import { signInAdmin } from "@/lib/admin/actions/auth";
import { adminLoginSchema, type AdminLoginValues } from "@/lib/validation/document";

export interface LoginFormProps {
  locale: Locale;
  dict: AdminDictionary;
  configured: boolean;
}

export function LoginForm({ locale, dict, configured }: LoginFormProps) {
  const router = useRouter();
  const t = dict.login;
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: AdminLoginValues) {
    setFormError(null);
    startTransition(async () => {
      const result = await signInAdmin(values);
      if (result.ok) {
        router.replace(`/${locale}/admin`);
        router.refresh();
        return;
      }
      if (result.error === "invalid_credentials") setFormError(t.invalidCredentials);
      else if (result.error === "forbidden") setFormError(t.notAdmin);
      else if (result.error === "unavailable") setFormError(dict.notConfigured);
      else setFormError(t.unexpectedError);
    });
  }

  const busy = isSubmitting || isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {formError}
        </div>
      ) : null}

      <FormField id="email" label={t.email} required error={errors.email?.message ? getValidationMessage(locale, errors.email.message) : undefined}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          aria-invalid={Boolean(errors.email)}
          disabled={!configured || busy}
          {...register("email")}
        />
      </FormField>

      <FormField id="password" label={t.password} required error={errors.password?.message ? getValidationMessage(locale, errors.password.message) : undefined}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          aria-invalid={Boolean(errors.password)}
          disabled={!configured || busy}
          {...register("password")}
        />
      </FormField>

      <Button type="submit" variant="primary" className="w-full" isLoading={busy} disabled={!configured}>
        {busy ? t.submitting : t.submit}
      </Button>
    </form>
  );
}
