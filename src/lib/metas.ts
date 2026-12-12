import type { Metadata } from "next";
import { ruta, type Idioma } from "@/lib/idioma";

/** Título, descripción y hreflang de una página pública. */
export function metas(
  idioma: Idioma,
  path: string,
  title: string,
  description: string,
  absolute = false,
): Metadata {
  const canon = ruta(idioma, path);
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canon,
      languages: {
        "es-PE": ruta("es", path),
        en: ruta("en", path),
      },
    },
    openGraph: {
      title,
      description,
      url: canon,
      locale: idioma === "en" ? "en_US" : "es_PE",
    },
  };
}
