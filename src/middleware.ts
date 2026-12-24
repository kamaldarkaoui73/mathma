import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, locales } from "@/i18n/config";
import { updateSession } from "@/lib/supabase/session";

/** Routes inside the admin area that require an authenticated user. */
const ADMIN_PATH = /^\/[^/]+\/admin(\/|$)/;

/**
 * 1. Redirects paths without a locale prefix to the default locale (Arabic).
 * 2. Sets the `x-mathma-locale` request header so the root layout can render
 *    `<html lang dir>` correctly.
 * 3. Refreshes the Supabase auth session and guards the admin area.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const locale = locales.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));

  if (!locale) {
    const url = request.nextUrl.clone();
    url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-mathma-locale", locale);
  const requestInit = { headers: requestHeaders };

  // Refresh the Supabase session; cookies it wants to set are applied below.
  const { sessionCookies } = await updateSession(request);

  // Admin guard: anonymous visitors are redirected to the login page once
  // Supabase is configured. Fine-grained role checks happen server-side in
  // `checkAdmin()` / `requireAdmin()`.
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  if (ADMIN_PATH.test(pathname) && !pathname.endsWith("/login") && supabaseConfigured && !sessionCookies.userId) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/admin/login`;
    url.search = "";
    const redirect = NextResponse.redirect(url);
    sessionCookies.cookies.forEach(({ name, value, options }) => redirect.cookies.set(name, value, options));
    return redirect;
  }

  const response = NextResponse.next({ request: requestInit });
  sessionCookies.cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  return response;
}

export const config = {
  matcher: [
    // Skip Next internals, API routes and static files (images, fonts, etc.).
    "/((?!_next/static|_next/image|api/|favicon.ico|icon.svg|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|otf|eot)$).*)",
  ],
};
