import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";

import { getDirection, isLocale, type Locale } from "@/i18n/config";

import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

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
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headerLocale = (await headers()).get("x-mathma-locale") ?? "";
  const locale: Locale = isLocale(headerLocale) ? headerLocale : "ar";
  const dir = getDirection(locale);

  return (
    <html lang={locale} dir={dir} className={`${cairo.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
