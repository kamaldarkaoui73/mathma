import { notFound } from "next/navigation";

import { isLocale, type Locale } from "./config";
import { getDictionary, type Dictionary } from "./dictionary";

/** Validate the `[locale]` route param and return a typed locale. */
export function resolveLocale(raw: string): Locale {
  if (!isLocale(raw)) notFound();
  return raw;
}

export async function loadLocale(raw: Promise<{ locale: string }>): Promise<{
  locale: Locale;
  dict: Dictionary;
}> {
  const { locale: rawLocale } = await raw;
  const locale = resolveLocale(rawLocale);
  return { locale, dict: getDictionary(locale) };
}
