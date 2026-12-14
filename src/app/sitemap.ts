import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";
import { listarSlugsAliados } from "@/services/aliados";
import { listarSlugsArticulos } from "@/services/articulos";
import { listarSlugsNoticias } from "@/services/noticias";
import { listarSlugsTalks } from "@/services/talks";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [talks, aliados, noticias, voces] = await Promise.all([
    listarSlugsTalks(),
    listarSlugsAliados(),
    listarSlugsNoticias(),
    listarSlugsArticulos(),
  ]);

  const fijas = [
    "",
    "/talks",
    "/noticias",
    "/voces",
    "/eventos",
    "/formacion",
    "/aliados",
    "/contacto",
    "/terminos",
    "/politica-de-seguridad",
    ...talks.map((slug) => `/talks/${slug}`),
    ...noticias.map((slug) => `/noticias/${slug}`),
    ...voces.map((slug) => `/voces/${slug}`),
    ...aliados.map((slug) => `/aliados/${slug}`),
  ];

  return fijas.flatMap((path) => {
    const es = `${SITIO.url}${path}`;
    const en = `${SITIO.url}${path === "" ? "/en" : `/en${path}`}`;
    const comun = {
      changeFrequency: (path === "" || path.split("/").length === 2 ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: path === "" ? 1 : 0.7,
      alternates: { languages: { "es-PE": es, en } },
    };
    return [
      { url: es, ...comun },
      { url: en, ...comun },
    ];
  });
}
