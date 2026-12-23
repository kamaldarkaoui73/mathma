import { GraduationCap, Presentation } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/ui/logo";
import type { Locale } from "@/i18n/config";
import { getCategoriesByAudience } from "@/lib/constants";
import { getDictionary } from "@/i18n/dictionary";

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();
  const studentCats = getCategoriesByAudience("student");
  const teacherCats = getCategoriesByAudience("teacher");

  return (
    <footer className="mt-auto border-t border-navy-800 bg-navy-950 text-navy-100">
      <div className="mathma-container grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo variant="light" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-200">{dict.footer.description}</p>
          <p className="mt-3 text-sm font-semibold text-turquoise-400">{dict.footer.tagline}</p>
        </div>

        <div>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
            <GraduationCap aria-hidden="true" className="h-4 w-4 text-turquoise-400" />
            {dict.footer.studentLinks}
          </h3>
          <ul className="space-y-2.5 text-sm">
            {studentCats.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/${locale}/student`}
                  className="text-navy-200 transition-colors hover:text-turquoise-300"
                >
                  {dict.sections[cat.slug]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
            <Presentation aria-hidden="true" className="h-4 w-4 text-turquoise-400" />
            {dict.footer.teacherLinks}
          </h3>
          <ul className="space-y-2.5 text-sm">
            {teacherCats.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/${locale}/teacher`}
                  className="text-navy-200 transition-colors hover:text-turquoise-300"
                >
                  {dict.sections[cat.slug]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800">
        <div className="mathma-container flex flex-col items-center justify-between gap-2 py-5 text-xs text-navy-300 sm:flex-row">
          <p>
            © {year} {dict.brand.name}. {dict.footer.rights}
          </p>
          <p>{dict.footer.madeFor}</p>
        </div>
      </div>
    </footer>
  );
}
