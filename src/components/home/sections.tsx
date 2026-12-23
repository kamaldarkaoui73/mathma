import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  FileText,
  Globe2,
  GraduationCap,
  Languages,
  Layers,
  LibraryBig,
  Lightbulb,
  ListChecks,
  NotebookPen,
  PenLine,
  Presentation,
  School,
  Sigma,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────  Hero  ────────────────────────────────── */

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.home.hero;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="hero-glow relative overflow-hidden border-b border-border bg-white">
      <div aria-hidden="true" className="bg-grid-soft pointer-events-none absolute inset-0 opacity-50" />
      <div className="mathma-container relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div className="animate-fade-up">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-turquoise-200 bg-turquoise-50 px-3.5 py-1.5 text-sm font-bold text-turquoise-700">
            <Sparkles aria-hidden="true" className="h-4 w-4" />
            {t.badge}
          </p>

          <h1 className="text-balance text-4xl font-extrabold leading-[1.15] tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
            {t.titleLead}{" "}
            <span className="text-gradient-brand">{t.titleAccent}</span>
          </h1>

          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-ink-muted sm:text-lg">
            {t.subtitle}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={`/${locale}/student`} size="lg" variant="primary">
              <GraduationCap aria-hidden="true" className="h-5 w-5" />
              {t.ctaStudent}
              <Arrow aria-hidden="true" className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href={`/${locale}/teacher`} size="lg" variant="outline">
              <Presentation aria-hidden="true" className="h-5 w-5" />
              {t.ctaTeacher}
            </ButtonLink>
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm font-medium text-ink-soft">
            <FileCheck2 aria-hidden="true" className="h-4 w-4 text-turquoise-600" />
            {t.note}
          </p>
        </div>

        {/* Decorative maths board */}
        <div className="relative hidden lg:block" aria-hidden="true">
          <div className="animate-float-slow relative mx-auto max-w-md rounded-3xl border border-navy-100 bg-white p-6 shadow-glow">
            <div className="flex items-center gap-2 border-b border-border pb-4">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-turquoise-400" />
              <span className="ms-auto font-latin text-xs font-bold text-ink-soft">Mathma</span>
            </div>

            <div className="mt-5 grid gap-3">
              <div className="flex items-center gap-4 rounded-2xl bg-navy-50 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-turquoise-400">
                  <Sigma className="h-5 w-5" />
                </span>
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 w-2/3 rounded-full bg-navy-200" />
                  <div className="h-2 w-1/2 rounded-full bg-navy-100" />
                </div>
                <span className="font-latin text-lg font-extrabold text-navy-900">1AC</span>
              </div>
              <div className="flex items-center gap-4 rounded-2xl bg-turquoise-50 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-turquoise-500 text-white">
                  <BookOpen className="h-5 w-5" />
                </span>
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 w-3/4 rounded-full bg-turquoise-200" />
                  <div className="h-2 w-1/2 rounded-full bg-turquoise-100" />
                </div>
                <span className="font-latin text-lg font-extrabold text-turquoise-700">2AC</span>
              </div>
              <div className="flex items-center gap-4 rounded-2xl bg-navy-50 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-turquoise-400">
                  <Target className="h-5 w-5" />
                </span>
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 w-3/5 rounded-full bg-navy-200" />
                  <div className="h-2 w-2/5 rounded-full bg-navy-100" />
                </div>
                <span className="font-latin text-lg font-extrabold text-navy-900">3AC</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl border border-dashed border-turquoise-300 bg-turquoise-50/50 px-4 py-3">
              <span className="font-latin text-xl font-extrabold text-navy-900">a² + b² = c²</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-turquoise-700 shadow-sm">
                ㎡
              </span>
            </div>
          </div>

          <div className="absolute -end-2 -top-4 -rotate-6 rounded-2xl border border-border bg-white px-4 py-2.5 text-sm font-bold text-navy-900 shadow-card">
            <span className="font-latin">π ≈ 3.14159</span>
          </div>
          <div className="absolute -bottom-4 -start-4 rotate-3 rounded-2xl border border-border bg-white px-4 py-2.5 text-sm font-bold text-turquoise-700 shadow-card">
            <span className="font-latin">x² − 4 = 0</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────  Levels  ──────────────────────────────── */

const LEVEL_ICONS: Record<(typeof LEVELS)[number], LucideIcon> = {
  "1AC": Sigma,
  "2AC": BookOpen,
  "3AC": Target,
};

const LEVEL_ACCENTS = {
  "1AC": "bg-navy-50 text-navy-800 group-hover:bg-navy-900 group-hover:text-turquoise-400",
  "2AC": "bg-turquoise-50 text-turquoise-700 group-hover:bg-turquoise-500 group-hover:text-white",
  "3AC": "bg-navy-50 text-navy-800 group-hover:bg-navy-900 group-hover:text-turquoise-400",
} as const;

export function LevelsSection({ dict }: { dict: Dictionary }) {
  const t = dict.home.levels;
  return (
    <section className="py-16 sm:py-20" aria-labelledby="levels-title">
      <div className="mathma-container">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {LEVELS.map((level) => {
            const Icon = LEVEL_ICONS[level];
            const item = t.items[level];
            return (
              <div
                key={level}
                className="group relative overflow-hidden rounded-2xl border border-border bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-turquoise-200 hover:shadow-card-hover"
              >
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-colors duration-300",
                      LEVEL_ACCENTS[level],
                    )}
                  >
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <span className="font-latin text-2xl font-extrabold text-navy-100 transition-colors group-hover:text-turquoise-100">
                    {level}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-extrabold text-navy-900">{item.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────  Student & Teacher  ────────────────────────── */

const STUDENT_ICONS: Record<string, LucideIcon> = {
  lessons: BookOpen,
  exercises: PenLine,
  homework: NotebookPen,
  localExams: School,
  regionalExams: Globe2,
  corrections: FileCheck2,
};

const TEACHER_ICONS: Record<string, LucideIcon> = {
  lessonPlans: ClipboardList,
  exercises: LibraryBig,
  supervisedTests: CalendarCheck,
  localExams: School,
  regionalExams: Globe2,
  corrections: ClipboardCheck,
};

function AreaSection({
  id,
  locale,
  dict,
  audience,
}: {
  id: string;
  locale: Locale;
  dict: Dictionary;
  audience: "student" | "teacher";
}) {
  const t = audience === "student" ? dict.home.student : dict.home.teacher;
  const icons = audience === "student" ? STUDENT_ICONS : TEACHER_ICONS;
  const isStudent = audience === "student";
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const items = t.items as unknown as Record<string, { title: string; description: string }>;

  return (
    <section
      id={id}
      className={cn("py-16 sm:py-20", isStudent ? "bg-white" : "border-y border-border bg-navy-950 text-white")}
      aria-labelledby={`${id}-title`}
    >
      <div className="mathma-container">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p
              className={cn(
                "mb-2 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide",
                isStudent ? "text-turquoise-600" : "text-turquoise-400",
              )}
            >
              <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", isStudent ? "bg-turquoise-500" : "bg-turquoise-400")} />
              {t.eyebrow}
            </p>
            <h2
              id={`${id}-title`}
              className={cn(
                "text-balance text-2xl font-extrabold tracking-tight sm:text-3xl",
                isStudent ? "text-navy-900" : "text-white",
              )}
            >
              {t.title}
            </h2>
            <p className={cn("mt-3 text-pretty text-base leading-relaxed", isStudent ? "text-ink-muted" : "text-navy-200")}>
              {t.subtitle}
            </p>
          </div>
          <ButtonLink
            href={`/${locale}/${audience}`}
            variant={isStudent ? "primary" : "secondary"}
            size="md"
            className="shrink-0"
          >
            {isStudent ? <GraduationCap aria-hidden="true" className="h-5 w-5" /> : <Presentation aria-hidden="true" className="h-5 w-5" />}
            {t.cta}
            <Arrow aria-hidden="true" className="h-4 w-4" />
          </ButtonLink>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(items).map(([key, item]) => {
            const Icon = icons[key] ?? FileText;
            return (
              <li
                key={key}
                className={cn(
                  "group rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5",
                  isStudent
                    ? "border-border bg-surface-muted hover:border-turquoise-200 hover:bg-white hover:shadow-card"
                    : "border-navy-800 bg-navy-900/60 hover:border-turquoise-500/60 hover:bg-navy-900",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
                    isStudent
                      ? "bg-turquoise-50 text-turquoise-600 group-hover:bg-turquoise-500 group-hover:text-white"
                      : "bg-turquoise-500/15 text-turquoise-400 group-hover:bg-turquoise-500 group-hover:text-white",
                  )}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className={cn("mt-4 text-base font-bold", isStudent ? "text-navy-900" : "text-white")}>{item.title}</h3>
                <p className={cn("mt-1.5 text-sm leading-relaxed", isStudent ? "text-ink-muted" : "text-navy-200")}>
                  {item.description}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function StudentSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return <AreaSection id="student-area" locale={locale} dict={dict} audience="student" />;
}

export function TeacherSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return <AreaSection id="teacher-area" locale={locale} dict={dict} audience="teacher" />;
}

/* ────────────────────────────────  Organization  ─────────────────────────── */

const ORGANIZATION_ICONS = [Layers, Languages, ListChecks, Lightbulb] as const;

export function OrganizationSection({ dict }: { dict: Dictionary }) {
  const t = dict.home.organization;
  const items = [t.items.levels, t.items.languages, t.items.categories, t.items.topics];
  return (
    <section className="py-16 sm:py-20" aria-labelledby="organization-title">
      <div className="mathma-container">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => {
            const Icon = ORGANIZATION_ICONS[index] ?? Layers;
            return (
              <li
                key={item.title}
                className="rounded-2xl border border-border bg-white p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-turquoise-200 hover:shadow-card-hover"
              >
                <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-turquoise-400">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-base font-bold text-navy-900">{item.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{item.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ────────────────────────────────────  CTA  ──────────────────────────────── */

export function CtaSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.home.cta;
  return (
    <section className="pb-20 pt-4">
      <div className="mathma-container">
        <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-12 text-center shadow-glow sm:px-12 sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-16 h-64 w-64 rounded-full bg-turquoise-500/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -start-10 h-64 w-64 rounded-full bg-turquoise-400/15 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-balance text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t.title}</h2>
            <p className="mt-3 text-pretty text-base leading-relaxed text-navy-200">{t.subtitle}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href={`/${locale}/student`} size="lg" variant="secondary">
                <GraduationCap aria-hidden="true" className="h-5 w-5" />
                {t.primary}
              </ButtonLink>
              <ButtonLink
                href={`/${locale}/teacher`}
                size="lg"
                variant="outline"
                className="border-navy-700 bg-transparent text-white hover:border-turquoise-400 hover:bg-navy-800 hover:text-white"
              >
                <Presentation aria-hidden="true" className="h-5 w-5" />
                {t.secondary}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
