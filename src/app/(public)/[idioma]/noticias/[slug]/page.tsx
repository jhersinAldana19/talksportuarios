import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GaleriaNota } from "@/components/GaleriaNota";
import { RegistrarVisitaNoticia } from "@/components/RegistrarVisitaNoticia";
import { JsonLd } from "@/components/JsonLd";
import { ui } from "@/i18n/interfaz";
import { formatearFecha } from "@/lib/formato";
import { idiomaDe, ruta, type ParamsIdiomaSlug } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import { traducirTexto } from "@/services/traduccion";
import { medidasDeUrls } from "@/services/imagenes";
import { extractoDe, listarNoticiasPublicadas, listarSlugsNoticias, obtenerNoticiaPorSlug, portadaDe } from "@/services/noticias";

export async function generateStaticParams() {
  const slugs = await listarSlugsNoticias();
  // Cache Components exige al menos un resultado. Si la base aún no tiene notas,
  // se prerenderiza una ruta de reserva; las notas nuevas se generan en la primera visita.
  if (slugs.length === 0) return [{ slug: "sin-noticias" }];
  return slugs.map((slug) => ({ slug }));
}

export const instant = false;

export async function generateMetadata({ params }: ParamsIdiomaSlug): Promise<Metadata> {
  const { slug, idioma: idiomaParam } = await params;
  const idioma = idiomaDe(idiomaParam);
  const noticia = await obtenerNoticiaPorSlug(slug);
  if (!noticia) return {};

  const [titulo, description] = await Promise.all([
    traducirTexto(idioma, noticia.titulo),
    traducirTexto(idioma, extractoDe(noticia)),
  ]);
  const base = metas(idioma, `/noticias/${noticia.slug}`, titulo, description);
  const portada = portadaDe(noticia.imagenes);
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      images: portada ? [{ url: portada }] : undefined,
    },
  };
}

function parrafos(texto: string) {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default async function PaginaNoticia({ params }: ParamsIdiomaSlug) {
  const { slug, idioma: idiomaParam } = await params;
  const idioma = idiomaDe(idiomaParam);
  const t = ui(idioma);
  const [noticia, todas] = await Promise.all([obtenerNoticiaPorSlug(slug), listarNoticiasPublicadas()]);
  if (!noticia) {
    if (slug === "sin-noticias") {
      return (
        <article className="mx-auto max-w-3xl px-4 py-16">
          <h1 className="text-3xl font-light text-titulo">{t.sinNotas}</h1>
        </article>
      );
    }
    notFound();
  }
  const [titulo, ...cuerpo] = await Promise.all([
    traducirTexto(idioma, noticia.titulo),
    ...parrafos(noticia.contenido).map((parrafo) => traducirTexto(idioma, parrafo)),
  ]);
  const otras = await Promise.all(
    todas
      .filter((otra) => otra.slug !== noticia.slug)
      .slice(0, 3)
      .map(async (otra) => ({ ...otra, titulo: await traducirTexto(idioma, otra.titulo) })),
  );

  const portada = portadaDe(noticia.imagenes);
  const fotos = await medidasDeUrls(noticia.imagenes.filter((img) => img.url !== portada).map((img) => img.url));
  const relacionadas = otras;
  const url = `${SITIO.url}${ruta(idioma, `/noticias/${noticia.slug}`)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: titulo,
    datePublished: noticia.fechaPublicacion.toISOString(),
    dateModified: noticia.updatedAt.toISOString(),
    description: cuerpo[0] ?? extractoDe(noticia),
    inLanguage: idioma === "en" ? "en" : "es-PE",
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: noticia.autor, url: SITIO.url },
    publisher: { "@type": "Organization", name: SITIO.nombre, url: SITIO.url },
    image: noticia.imagenes.map((img) => `${SITIO.url}${img.url}`),
  };

  return (
    <article className="nota">
      <RegistrarVisitaNoticia slug={noticia.slug} />
      <style>{`
        .nota {
          box-sizing: border-box;
          width: min(72rem, 100%);
          margin: 1.75rem auto 3.5rem;
          padding: 0 1rem;
        }
        .nota-meta,
        .nota-titulo,
        .nota-texto,
        .nota-otras a {
          font-family: var(--font-inter), Inter, sans-serif;
        }
        .nota-meta { margin: 0; font-size: 0.875rem; color: color-mix(in srgb, var(--texto) 70%, transparent); }
        .nota-titulo {
          margin: 0.55rem 0 0;
          font-weight: 300;
          font-size: 1.5rem;
          line-height: 1.2;
          color: var(--titulo);
        }
        .nota-texto {
          margin-top: 1.15rem;
          font-size: 1rem;
          line-height: 1.65;
          color: var(--texto);
        }
        .nota-texto::after { content: ""; display: block; clear: both; }
        .nota-texto p { margin: 0; }
        .nota-texto p + p { margin-top: 1rem; }
        .nota-portada {
          display: block;
          width: min(100%, 28rem);
          height: auto;
          margin: 0 0 1rem;
          border-radius: 3px;
        }
        .nota-otras { margin: 2rem 0 0; border-top: 1px solid var(--borde); }
        .nota-otras ul { margin: 0; padding: 0; list-style: none; }
        .nota-otras h2 {
          margin: 1rem 0 0.25rem;
          font-size: 1.375rem;
          font-weight: 600;
          line-height: 1.25;
          color: var(--titulo);
        }
        .nota-otras li { padding: 0.75rem 0; border-bottom: 1px solid var(--borde); }
        .nota-otras a { font-size: 0.875rem; font-weight: 500; line-height: 1.35; color: var(--titulo); text-decoration: none; }
        .nota-otras a:hover { color: var(--texto); }
        @media (min-width: 640px) {
          .nota-titulo { font-size: 2.25rem; }
          .nota-portada {
            float: right;
            width: min(46%, 26rem);
            margin: 0.15rem 0 0.85rem 1.5rem;
          }
        }
      `}</style>
      <JsonLd datos={jsonLd} />
      <p className="nota-meta">
        <time dateTime={noticia.fechaPublicacion.toISOString()}>{formatearFecha(noticia.fechaPublicacion, idioma)}</time>
        <span> · {noticia.autor}</span>
      </p>
      <h1 className="nota-titulo">{titulo}</h1>
      {noticia.patrocinado ? <p className="mt-3 text-sm font-medium text-magenta">{t.contenidoPatrocinado}</p> : null}

      <div className="nota-texto">
        {portada ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={portada} alt="" className="nota-portada" />
        ) : null}
        {cuerpo.map((parrafo) => (
          <p key={parrafo.slice(0, 48)}>{parrafo}</p>
        ))}
      </div>

      {fotos.length > 0 ? <GaleriaNota fotos={fotos} /> : null}

      {relacionadas.length > 0 ? (
        <aside className="nota-otras">
          <h2>{t.otrasNotas}</h2>
          <ul>
            {relacionadas.map((otra) => (
              <li key={otra.id}>
                <Link href={ruta(idioma, `/noticias/${otra.slug}`)}>{otra.titulo}</Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}
