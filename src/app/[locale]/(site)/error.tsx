"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to the console; wire to an error-reporting service later.
    console.error(error);
  }, [error]);

  return (
    <div className="mathma-container flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-wide text-turquoise-600">Mathma</p>
      <h1 className="mt-2 text-2xl font-extrabold text-navy-900 sm:text-3xl">
        حدث خطأ غير متوقع · Une erreur inattendue est survenue
      </h1>
      <p className="mt-3 max-w-md text-sm text-ink-muted">
        نعتذر عن الإزعاج. حاول إعادة تحميل الصفحة. · Désolé pour la gêne occasionnée. Essayez de recharger la page.
      </p>
      <Button className="mt-6" onClick={reset}>
        إعادة المحاولة · Réessayer
      </Button>
    </div>
  );
}
