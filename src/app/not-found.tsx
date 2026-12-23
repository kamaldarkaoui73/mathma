import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mathma-container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-latin text-6xl font-extrabold text-turquoise-500">404</p>
      <h1 className="mt-4 text-2xl font-extrabold text-navy-900 sm:text-3xl">
        الصفحة غير موجودة · Page introuvable
      </h1>
      <p className="mt-3 max-w-md text-sm text-ink-muted">
        الصفحة التي تبحث عنها غير موجودة أو تم نقلها. · La page que vous recherchez est introuvable ou a été déplacée.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/ar" className={cn(buttonVariants({ variant: "primary" }))}>
          العربية
        </Link>
        <Link href="/fr" className={cn(buttonVariants({ variant: "outline" }))}>
          Français
        </Link>
      </div>
    </div>
  );
}
