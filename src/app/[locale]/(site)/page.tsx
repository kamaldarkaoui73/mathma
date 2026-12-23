import type { Metadata } from "next";

import {
  CtaSection,
  Hero,
  LevelsSection,
  OrganizationSection,
  StudentSection,
  TeacherSection,
} from "@/components/home/sections";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: { absolute: dict.meta.title },
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { ar: "/ar", fr: "/fr" },
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      locale: locale === "ar" ? "ar_MA" : "fr_MA",
      type: "website",
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const dict = getDictionary(locale);

  return (
    <>
      <Hero locale={locale} dict={dict} />
      <LevelsSection dict={dict} />
      <StudentSection locale={locale} dict={dict} />
      <TeacherSection locale={locale} dict={dict} />
      <OrganizationSection dict={dict} />
      <CtaSection locale={locale} dict={dict} />
    </>
  );
}
