import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "ar"];
const COOKIE = "as_locale";

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Optimistic admin gate — the admin layout performs the authoritative role check.
  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !req.cookies.get("as_session")) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  const seg = pathname.split("/")[1];
  if (LOCALES.includes(seg)) {
    const res = NextResponse.next();
    // Persist the language the visitor is browsing in.
    if (req.cookies.get(COOKIE)?.value !== seg) {
      res.cookies.set(COOKIE, seg, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return res;
  }

  const saved = req.cookies.get(COOKIE)?.value;
  const accept = req.headers.get("accept-language") ?? "";
  const locale = saved && LOCALES.includes(saved) ? saved : /^ar\b|,\s*ar\b/i.test(accept) ? "ar" : "en";
  return NextResponse.redirect(new URL(`/${locale}${pathname === "/" ? "" : pathname}${search}`, req.url));
}

export const config = {
  matcher: ["/((?!api|_next|assets|uploads|icon|apple-icon|opengraph-image|robots.txt|sitemap.xml|manifest.webmanifest|.*\\..*).*)"],
};
