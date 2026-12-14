import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CompartirNota } from "@/components/CompartirNota";
import { GaleriaNota, type FotoNota } from "@/components/GaleriaNota";
import { JsonLd } from "@/components/JsonLd";
import { RegistrarVisitaNoticia } from "@/components/RegistrarVisitaNoticia";
import { ui } from "@/i18n/interfaz";
import { formatearFecha } from "@/lib/formato";
import { idiomaDe, ruta, type ParamsIdiomaSlug } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import { medidasDeUrls } from "@/services/imagenes";
import { extractoDe, listarNoticiasPublicadas, listarSlugsNoticias, obtenerNoticiaPorSlug, portadaDe } from "@/services/noticias";
import { traducirTexto } from "@/services/traduccion";

export async function generateStaticParams() {
  const slugs = await listarSlugsNoticias();
  // Cache Components exige al menos un resultado. Si la base aún no tiene notas,
  // se prerenderiza una ruta de reserva; las notas nuevas se generan en la primera visita.
  if (slugs.length === 0) return [{ slug: "sin-noticias" }];
  return slugs.map((slug) => ({ slug }));
}

export const instant = false;

type FotoGuardada = { url: string; esPortada: boolean; leyenda: string; alt: string };

function recortar(texto: string, max: number) {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max).trimEnd();
  const espacio = corte.lastIndexOf(" ");
  const base = espacio > max * 0.6 ? corte.slice(0, espacio) : corte;
  return `${base}…`;
}

function absoluta(rutaImagen: string) {
  if (rutaImagen.startsWith("https://") || rutaImagen.startsWith("http://")) return rutaImagen;
  return `${SITIO.url}${rutaImagen.startsWith("/") ? rutaImagen : `/${rutaImagen}`}`;
}

function galeriaDe(imagenes: FotoGuardada[]): FotoNota[] {
  if (imagenes.length === 0) return [];
  const portada = imagenes.find((img) => img.esPortada) ?? imagenes[0];
  const orden = [portada, ...imagenes.filter((img) => img !== portada)];
  return orden.map((img) => {
    const leyenda = img.leyenda?.trim() ?? "";
    return { url: img.url, leyenda, alt: img.alt?.trim() || leyenda };
  });
}

function parrafos(texto: string) {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export async function generateMetadata({ params }: ParamsIdiomaSlug): Promise<Metadata> {
  const { slug, idioma: idiomaParam } = await params;
  const idioma = idiomaDe(idiomaParam);
  const noticia = await obtenerNoticiaPorSlug(slug);
  if (!noticia) return {};

  const [titulo, description] = await Promise.all([
    traducirTexto(idioma, noticia.titulo),
    traducirTexto(idioma, extractoDe(noticia)),
  ]);
  const resumen = recortar(description, 155);
  const base = metas(idioma, `/noticias/${noticia.slug}`, titulo, resumen);
  const fotos = galeriaDe(noticia.imagenes);
  const primera = fotos[0];
  const medida = primera ? (await medidasDeUrls([primera.url]))[0] : undefined;
  const imagen = primera ? absoluta(primera.url) : undefined;
  const url = `${SITIO.url}${ruta(idioma, `/noticias/${noticia.slug}`)}`;
  const ancho = medida && medida.ancho > 20 ? medida.ancho : undefined;
  const alto = medida && medida.alto > 20 ? medida.alto : undefined;

  return {
    ...base,
    description: resumen,
    alternates: { ...base.alternates, canonical: url },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      ...base.openGraph,
      type: "article",
      title: titulo,
      description: resumen,
      url,
      siteName: SITIO.nombre,
      locale: idioma === "en" ? "en_US" : "es_PE",
      publishedTime: noticia.fechaPublicacion.toISOString(),
      modifiedTime: noticia.updatedAt.toISOString(),
      images: imagen
        ? [{ url: imagen, width: ancho, height: alto, alt: primera?.alt || titulo }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: resumen,
      images: imagen ? [imagen] : undefined,
    },
  };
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

  const textos = parrafos(noticia.contenido);
  const [titulo, ...cuerpo] = await Promise.all([
    traducirTexto(idioma, noticia.titulo),
    ...textos.map((parrafo) => traducirTexto(idioma, parrafo)),
  ]);
  const fotos = galeriaDe(noticia.imagenes);
  const otras = todas.filter((otra) => otra.slug !== noticia.slug).slice(0, 3);
  const relacionadas = await Promise.all(
    otras.map(async (otra) => {
      const [tituloOtra, extracto] = await Promise.all([
        traducirTexto(idioma, otra.titulo),
        traducirTexto(idioma, extractoDe(otra)),
      ]);
      return {
        id: otra.id,
        slug: otra.slug,
        titulo: tituloOtra,
        extracto: recortar(extracto, 150),
        fecha: otra.fechaPublicacion,
        portada: portadaDe(otra.imagenes),
      };
    }),
  );
  const url = `${SITIO.url}${ruta(idioma, `/noticias/${noticia.slug}`)}`;
  const resumen = recortar(cuerpo[0] ?? extractoDe(noticia), 155);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: titulo,
    datePublished: noticia.fechaPublicacion.toISOString(),
    dateModified: noticia.updatedAt.toISOString(),
    description: resumen,
    inLanguage: idioma === "en" ? "en" : "es-PE",
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: noticia.autor, url: SITIO.url },
    publisher: { "@type": "Organization", name: SITIO.nombre, url: SITIO.url },
    image: fotos.map((img) => absoluta(img.url)),
  };

  return (
    <article className="nota">
      <RegistrarVisitaNoticia slug={noticia.slug} />
      <style>{`
        .nota {
          box-sizing: border-box;
          width: min(62.5rem, 100%);
          margin: 1.75rem auto 3.5rem;
          padding: 0 1rem;
        }
        .nota-miga,
        .nota-meta,
        .nota-titulo,
        .nota-texto,
        .nota-relacionadas {
          font-family: var(--font-inter), Inter, sans-serif;
        }
        .nota-miga ol {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
          margin: 0;
          padding: 0;
          list-style: none;
          font-size: 0.8125rem;
          line-height: 1.4;
          color: color-mix(in srgb, var(--texto) 68%, transparent);
        }
        .nota-miga li { display: inline; }
        .nota-miga li + li::before { content: ">"; margin-right: 0.35rem; }
        .nota-miga a { color: inherit; text-decoration: none; }
        .nota-miga a:hover { color: var(--titulo); }
        .nota-miga [aria-current="page"] { color: var(--texto); }
        .nota-titulo {
          margin: 0.9rem 0 0;
          font-weight: 300;
          font-size: 1.5rem;
          line-height: 1.2;
          color: var(--titulo);
        }
        .nota-meta { margin: 0.55rem 0 0; font-size: 0.9375rem; color: color-mix(in srgb, var(--texto) 70%, transparent); }
        .nota-texto {
          margin-top: 1.35rem;
          font-size: 1rem;
          line-height: 1.65;
          color: var(--texto);
        }
        .nota-texto p { margin: 0; }
        .nota-texto p + p { margin-top: 1rem; }
        .nota-relacionadas { margin: 2.5rem 0 0; padding-top: 1.5rem; border-top: 1px solid var(--borde); }
        .nota-relacionadas h2 {
          margin: 0;
          font-size: 1.375rem;
          font-weight: 600;
          line-height: 1.25;
          color: var(--titulo);
        }
        .nota-relacionadas-lista {
          display: grid;
          gap: 1.35rem;
          margin: 1.1rem 0 0;
          padding: 0;
          list-style: none;
        }
        .nota-card a { display: flex; flex-direction: column; height: 100%; color: inherit; text-decoration: none; }
        .nota-card img, .nota-card-vacia {
          display: block;
          width: 100%;
          aspect-ratio: 16 / 9;
          object-fit: cover;
          background: var(--suave);
        }
        .nota-card time {
          margin-top: 0.65rem;
          font-size: 0.8125rem;
          color: color-mix(in srgb, var(--texto) 68%, transparent);
        }
        .nota-card h3 {
          margin: 0.35rem 0 0;
          font-family: inherit;
          font-size: 1.0625rem;
          font-weight: 500;
          line-height: 1.3;
          color: var(--titulo);
        }
        .nota-card p { margin: 0.45rem 0 0; font-size: 0.9375rem; line-height: 1.45; color: var(--texto); }
        .nota-card .leer { margin-top: 0.7rem; font-size: 0.875rem; font-weight: 500; color: var(--color-marino); }
        .dark .nota-card .leer { color: var(--color-claro); }
        .nota-card a:hover h3 { color: var(--texto); }
        .nota-ver-todas {
          display: inline-block;
          margin-top: 1.25rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--titulo);
          text-decoration: none;
        }
        .nota-ver-todas:hover { color: var(--texto); }
        @media (min-width: 720px) {
          .nota-titulo { font-size: 2.25rem; }
          .nota-relacionadas-lista { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
      `}</style>
      <JsonLd datos={jsonLd} />
      <nav className="nota-miga" aria-label={t.miga}>
        <ol>
          <li>
            <Link href={ruta(idioma, "/")}>{t.inicio}</Link>
          </li>
          <li>
            <Link href={ruta(idioma, "/noticias")}>{t.noticias}</Link>
          </li>
          <li aria-current="page">{titulo}</li>
        </ol>
      </nav>
      <h1 className="nota-titulo">{titulo}</h1>
      <p className="nota-meta">
        <time dateTime={noticia.fechaPublicacion.toISOString()}>{formatearFecha(noticia.fechaPublicacion, idioma)}</time>
        <span> · {noticia.autor}</span>
      </p>
      {noticia.patrocinado ? <p className="mt-3 text-sm font-medium text-magenta">{t.contenidoPatrocinado}</p> : null}

      {fotos.length > 0 ? (
        <GaleriaNota
          fotos={fotos}
          etiquetaGaleria={t.galeriaImagenes}
          etiquetaCarrusel={t.carrusel}
          anterior={t.imagenAnterior}
          siguiente={t.imagenSiguiente}
        />
      ) : null}

      <CompartirNota
        url={url}
        titulo={titulo}
        compartir={t.compartir}
        copiarEnlace={t.copiarEnlace}
        enlaceCopiado={t.enlaceCopiado}
        facebook={t.compartirFacebook}
        linkedin={t.compartirLinkedin}
        x={t.compartirX}
        whatsapp={t.compartirWhatsapp}
      />

      <div className="nota-texto">
        {cuerpo.map((parrafo, indice) => (
          <p key={indice}>{parrafo}</p>
        ))}
      </div>

      {relacionadas.length > 0 ? (
        <aside className="nota-relacionadas">
          <h2>{t.noticiasRelacionadas}</h2>
          <ul className="nota-relacionadas-lista">
            {relacionadas.map((otra) => (
              <li key={otra.id} className="nota-card">
                <Link href={ruta(idioma, `/noticias/${otra.slug}`)}>
                  {otra.portada ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={otra.portada} alt="" />
                  ) : (
                    <span className="nota-card-vacia" />
                  )}
                  <time dateTime={otra.fecha.toISOString()}>{formatearFecha(otra.fecha, idioma)}</time>
                  <h3>{otra.titulo}</h3>
                  {otra.extracto ? <p>{otra.extracto}</p> : null}
                  <span className="leer">{t.leerMas}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="nota-ver-todas" href={ruta(idioma, "/noticias")}>
            {t.verTodasNoticias}
          </Link>
        </aside>
      ) : null}
    </article>
  );
}
