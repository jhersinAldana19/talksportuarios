import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PanelArticulo } from "@/components/PanelArticulo";
import { ui } from "@/i18n/interfaz";
import { formatearFecha } from "@/lib/formato";
import { aplicarPartesHtml, esHtml, partesDeHtml, textoPlanoDe } from "@/lib/html-articulo";
import { idiomaDe, ruta, type ParamsIdiomaSlug } from "@/lib/idioma";
import { sanitizarHtmlArticulo } from "@/lib/sanitizar-articulo";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import {
  bloquesDe,
  extractoDe,
  listarSlugsArticulos,
  obtenerArticuloPorSlug,
  portadaDe,
  type BloqueArticulo,
} from "@/services/articulos";
import { traducirTexto } from "@/services/traduccion";

export async function generateStaticParams() {
  const slugs = await listarSlugsArticulos();
  if (slugs.length === 0) return [{ slug: "sin-articulos" }];
  return slugs.map((slug) => ({ slug }));
}

export const instant = false;

export async function generateMetadata({ params }: ParamsIdiomaSlug): Promise<Metadata> {
  const { slug, idioma: idiomaParam } = await params;
  const idioma = idiomaDe(idiomaParam);
  const articulo = await obtenerArticuloPorSlug(slug);
  if (!articulo) return {};

  const [titulo, description] = await Promise.all([
    traducirTexto(idioma, articulo.titulo),
    traducirTexto(idioma, extractoDe(articulo)),
  ]);
  const base = metas(idioma, `/voces/${articulo.slug}`, titulo, description);
  const portada = portadaDe(articulo.imagenes);
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      images: portada ? [{ url: portada }] : undefined,
    },
  };
}

function textosDe(bloques: BloqueArticulo[]) {
  return bloques.flatMap((bloque) => (bloque.tipo === "lista" || bloque.tipo === "pasos" ? bloque.items : [bloque.texto]));
}

function conTextos(bloques: BloqueArticulo[], textos: string[]): BloqueArticulo[] {
  let cursor = 0;
  return bloques.map((bloque) => {
    if (bloque.tipo === "lista" || bloque.tipo === "pasos") {
      const items = textos.slice(cursor, cursor + bloque.items.length);
      cursor += bloque.items.length;
      return { ...bloque, items };
    }
    const texto = textos[cursor] ?? bloque.texto;
    cursor += 1;
    return { ...bloque, texto };
  });
}

export default async function PaginaArticulo({ params }: ParamsIdiomaSlug) {
  const { slug, idioma: idiomaParam } = await params;
  const idioma = idiomaDe(idiomaParam);
  const t = ui(idioma);
  const articulo = await obtenerArticuloPorSlug(slug);
  if (!articulo) {
    if (slug === "sin-articulos") {
      return (
        <article className="mx-auto max-w-3xl px-4 py-16">
          <h1 className="text-3xl font-light text-titulo">{t.vocesVacio}</h1>
        </article>
      );
    }
    notFound();
  }

  const htmlBase = esHtml(articulo.contenido) ? sanitizarHtmlArticulo(articulo.contenido) : "";
  const bloques = htmlBase ? [] : bloquesDe(articulo.contenido);
  const partesHtml = htmlBase ? partesDeHtml(htmlBase) : [];
  const [titulo, lead, ...traducidos] = await Promise.all([
    traducirTexto(idioma, articulo.titulo),
    traducirTexto(idioma, articulo.extracto?.trim() || ""),
    ...(htmlBase ? partesHtml : textosDe(bloques)).map((texto) => traducirTexto(idioma, texto)),
  ]);
  const cuerpo = htmlBase ? [] : conTextos(bloques, traducidos);
  const htmlTraducido = htmlBase ? aplicarPartesHtml(htmlBase, traducidos) : "";
  const textoPlano = htmlTraducido
    ? textoPlanoDe(htmlTraducido)
    : cuerpo
        .map((bloque) => {
          if (bloque.tipo === "titulo") return bloque.texto;
          if (bloque.tipo === "lista" || bloque.tipo === "pasos") return bloque.items.map((item) => `• ${item}`).join("\n");
          return bloque.texto;
        })
        .join("\n\n");
  const portada = portadaDe(articulo.imagenes);
  const url = `${SITIO.url}${ruta(idioma, `/voces/${articulo.slug}`)}`;

  return (
    <article className="voz">
      <style>{`
        .voz {
          box-sizing: border-box;
          width: min(72rem, 100%);
          margin: 0 auto;
          padding: 1.75rem 1rem 3.5rem;
          color: var(--texto);
        }
        .voz-fila { display: block; }
        .voz-foto {
          display: block;
          width: 100%;
          height: auto;
          margin: 1.35rem 0 0;
          aspect-ratio: 16 / 9;
          object-fit: cover;
          object-position: center 58%;
          border-radius: 3px;
        }
        .voz,
        .voz a { font-family: var(--font-inter), Inter, sans-serif; }
        .voz-vuelta {
          margin: 0;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.4;
        }
        .voz-vuelta a { color: color-mix(in srgb, var(--texto) 55%, transparent); text-decoration: none; }
        .voz-vuelta a:hover { color: var(--texto); }
        .voz-titulo {
          margin: 0.85rem 0 0;
          max-width: 40rem;
          font-family: var(--font-inter), Inter, sans-serif;
          font-weight: 400;
          font-size: 2rem;
          line-height: 1.27;
          letter-spacing: 0;
          color: var(--texto);
        }
        .voz-meta,
        .voz-lead {
          max-width: 38rem;
          font-size: 0.9375rem;
          line-height: 1.55;
        }
        .voz-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 1.15rem;
          margin: 0.9rem 0 0;
          color: color-mix(in srgb, var(--texto) 62%, transparent);
        }
        .voz-autor { display: inline-flex; align-items: center; gap: 0.4rem; }
        .voz-autor svg { width: 1.05rem; height: 1.05rem; flex-shrink: 0; }
        .voz-lead { margin: 0.45rem 0 0; }
        .voz-patrocinado {
          margin: 0.85rem 0 0;
          font-size: 0.875rem;
          font-weight: 500;
          color: color-mix(in srgb, var(--texto) 62%, transparent);
        }
        .voz-cuerpo {
          margin-top: 1.5rem;
          font-size: 1rem;
          line-height: 1.7;
        }
        .voz-cuerpo p { margin: 0; }
        .voz-cuerpo p + p,
        .voz-cuerpo h2,
        .voz-cuerpo ul,
        .voz-cuerpo ol { margin-top: 1rem; }
        .voz-cuerpo h2 {
          margin-bottom: 0;
          font-family: var(--font-inter), Inter, sans-serif;
          font-size: 1.125rem;
          font-weight: 600;
          line-height: 1.35;
          color: var(--texto);
          scroll-margin-top: 6.5rem;
        }
        .voz-cuerpo h2 + p,
        .voz-cuerpo h2 + ul,
        .voz-cuerpo h2 + ol { margin-top: 0.55rem; }
        .voz-cuerpo ul,
        .voz-cuerpo ol { margin-bottom: 0; padding-left: 1.25rem; }
        .voz-cuerpo ul { list-style: disc; }
        .voz-cuerpo ol { list-style: decimal; }
        .voz-cuerpo a { color: inherit; text-decoration: underline; }
        .voz-cuerpo img { display: block; max-width: 100%; height: auto; margin: 1rem 0; }
        .voz-cuerpo blockquote {
          margin: 1rem 0 0;
          padding-left: 0.9rem;
          border-left: 2px solid color-mix(in srgb, var(--texto) 28%, transparent);
        }
        .voz-cuerpo li + li { margin-top: 0.35rem; }
        .voz-fija { display: none; }
        .voz-panel { display: flex; flex-direction: column; gap: 2rem; color: var(--texto); }
        .voz-panel-fila { display: grid; grid-template-columns: 2.75rem minmax(0, 1fr) 2.5rem; column-gap: 1rem; align-items: center; }
        .voz-panel button {
          box-sizing: border-box;
          width: 2.5rem;
          height: 2.5rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          border: 1px solid currentColor;
          border-radius: 2px;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }
        .voz-panel button svg { width: 1.15rem; height: 1.15rem; }
        .voz-panel button:hover { background: color-mix(in srgb, var(--texto) 8%, transparent); }
        .voz-panel-titulo { margin: 0; font-size: 1.25rem; font-weight: 500; line-height: 1.2; }
        .voz-panel-texto { min-width: 0; }
        .voz-panel-texto p { margin: 0; font-size: 0.9375rem; font-weight: 500; line-height: 1.3; }
        .voz-panel-texto span { display: block; margin-top: 0.2rem; font-size: 0.75rem; font-weight: 400; letter-spacing: 0.04em; color: color-mix(in srgb, var(--texto) 55%, transparent); }
        @media (min-width: 960px) {
          .voz-fila {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 18rem;
            gap: 3rem;
            align-items: start;
          }
          .voz-titulo { font-size: 41px; line-height: 52px; }
          .voz-fija {
            display: block;
            position: sticky;
            top: 6.25rem;
            margin-top: 0.15rem;
          }
        }
        @media print {
          .voz-fija { display: none; }
        }
      `}</style>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: titulo,
          datePublished: articulo.fechaPublicacion.toISOString(),
          dateModified: articulo.updatedAt.toISOString(),
          description: extractoDe(articulo),
          inLanguage: idioma === "en" ? "en" : "es-PE",
          mainEntityOfPage: url,
          author: { "@type": "Organization", name: articulo.autor, url: SITIO.url },
          publisher: { "@type": "Organization", name: SITIO.nombre, url: SITIO.url },
          image: portada ? [`${SITIO.url}${portada}`] : undefined,
        }}
      />
      <div className="voz-fila">
      <div className="voz-principal">
      <p className="voz-vuelta">
        <Link href={ruta(idioma, "/voces")}>{t.voces}</Link>
      </p>
      <h1 className="voz-titulo">{titulo}</h1>
      <p className="voz-meta">
        <time dateTime={articulo.fechaPublicacion.toISOString()}>{formatearFecha(articulo.fechaPublicacion, idioma)}</time>
        <span className="voz-autor">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5.5 19.2v-.6a4.2 4.2 0 0 1 4.2-4.2h4.6a4.2 4.2 0 0 1 4.2 4.2v.6" strokeLinecap="round" />
          </svg>
          {articulo.autor}
        </span>
      </p>
      {lead ? <p className="voz-lead">{lead}</p> : null}
      {articulo.patrocinado ? <p className="voz-patrocinado">{t.contenidoPatrocinado}</p> : null}
      {portada ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={portada} alt="" className="voz-foto" />
      ) : null}
      <div className="voz-cuerpo">
        {htmlTraducido ? (
          <div dangerouslySetInnerHTML={{ __html: htmlTraducido }} />
        ) : null}
        {cuerpo.map((bloque, i) => {
          if (bloque.tipo === "titulo") return <h2 key={i}>{bloque.texto}</h2>;
          if (bloque.tipo === "lista") {
            return (
              <ul key={i}>
                {bloque.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          }
          if (bloque.tipo === "pasos") {
            return (
              <ol key={i}>
                {bloque.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            );
          }
          return <p key={i}>{bloque.texto}</p>;
        })}
      </div>
      </div>
      <PanelArticulo
        url={url}
        titulo={titulo}
        texto={textoPlano}
        archivo={articulo.slug}
        etiquetas={{
          imprimir: t.imprimir,
          copiar: t.copiarEnlace,
          descargar: t.descargarTexto,
          copiado: t.copiado,
        }}
      />
      </div>
    </article>
  );
}
