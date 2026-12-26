import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Analytics } from "@vercel/analytics/next";

import { getDirection, isLocale, type Locale } from "@/i18n/config";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Mathma",
    template: "%s | Mathma",
  },
  description:
    "Mathma — plateforme marocaine de mathématiques pour le collège (1AC, 2AC, 3AC) : cours, exercices, devoirs, examens et corrigés.",
  applicationName: "Mathma",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#132540",
  width: "device-width",
  initialScale: 1,
};

/**
 * Root layout. The active locale is forwarded by the middleware in the
 * `x-mathma-locale` request header so `<html lang dir>` are correct for both
 * Arabic (RTL) and French (LTR) on the very first server-rendered byte.
 *
 * Fonts are self-hosted (`public/fonts/*.woff2`, declared in `globals.css`)
 * instead of using `next/font/google`: the Google loader fetches fonts at
 * build time and crashed on Vercel's build network. Self-hosting removes that
 * external dependency entirely.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headerLocale = (await headers()).get("x-mathma-locale") ?? "";
  const locale: Locale = isLocale(headerLocale) ? headerLocale : "ar";
  const dir = getDirection(locale);

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/cairo-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/cairo-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/jakarta-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="flex min-h-screen flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
