import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

// En Next 16 el antiguo middleware.ts se llama proxy.ts.
// El panel sigue protegido por la cookie JWT. El sitio público no la mira:
// el español se reescribe a /es por dentro (la URL visible no cambia) y el inglés es /en.
const { auth } = NextAuth(authConfig);

function esArchivo(pathname: string) {
  return pathname.split("/").pop()?.includes(".") ?? false;
}

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) return;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/imagenes") ||
    pathname.startsWith("/marca") ||
    pathname.startsWith("/partners") ||
    esArchivo(pathname)
  ) {
    return NextResponse.next();
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return NextResponse.next();
  }

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/^\/es/, "") || "/";
    return NextResponse.redirect(url);
  }

  const url = req.nextUrl.clone();
  url.pathname = pathname === "/" ? "/es" : `/es${pathname}`;
  return NextResponse.rewrite(url);
});

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
