import type { Metadata } from "next";

import { TopicManager } from "@/components/admin/topic-manager";
import { getDictionary } from "@/i18n/dictionary";
import { resolveLocale } from "@/i18n/server";
import { getTopics } from "@/lib/documents/queries";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = raw === "fr" ? "fr" : "ar";
  return { title: getDictionary(locale).admin.topics.title, robots: { index: false, follow: false } };
}

export default async function AdminTopicsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const dict = getDictionary(locale);
  const t = dict.admin.topics;
  const topics = await getTopics(undefined, true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{t.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.subtitle}</p>
      </div>
      <TopicManager locale={locale} dict={dict} topics={topics} />
    </div>
  );
}
