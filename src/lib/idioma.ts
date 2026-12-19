export const IDIOMAS = ["es", "en"] as const;

export type Idioma = (typeof IDIOMAS)[number];

export function idiomaDe(valor: string | undefined | null): Idioma {
  return valor === "en" ? "en" : "es";
}

/** Quita el prefijo /en para comparar la ruta visible con los enlaces en español. */
export function sinPrefijo(pathname: string) {
  // /es es la ruta interna que crea proxy.ts; a veces llega aquí y no debe quedar en los enlaces.
  if (pathname === "/en" || pathname === "/es") return "/";
  if (pathname.startsWith("/en/") || pathname.startsWith("/es/")) return pathname.slice(3) || "/";
  return pathname;
}

/** Español se queda en la URL actual. Inglés vive en /en. */
export function ruta(idioma: Idioma, path: string) {
  const limpia = path.startsWith("/") ? path : `/${path}`;
  if (idioma === "es") return limpia;
  if (limpia === "/") return "/en";
  return `/en${limpia}`;
}

/** Un href interno (/talks/…) pasa a /en/… cuando el visitante está en inglés. */
export function localizarHref(idioma: Idioma, href: string) {
  if (idioma !== "en") return href;
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (
    href.startsWith("/admin") ||
    href.startsWith("/api") ||
    href.startsWith("/imagenes") ||
    href === "/en" ||
    href.startsWith("/en/")
  ) {
    return href;
  }
  return ruta("en", href);
}

export type ParamsIdioma = { params: Promise<{ idioma: string }> };
export type ParamsIdiomaSlug = { params: Promise<{ idioma: string; slug: string }> };
