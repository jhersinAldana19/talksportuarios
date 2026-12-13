import type { Metadata } from "next";
import Link from "next/link";
import { CarruselNoticias } from "@/components/CarruselNoticias";
import { ui } from "@/i18n/interfaz";
import { formatearFecha } from "@/lib/formato";
import { idiomaDe, localizarHref, type ParamsIdioma } from "@/lib/idioma";
import { TITULO_HERO_NOTICIAS } from "@/lib/marca";
import { metas } from "@/lib/metas";
import { listarCarruselPublico } from "@/services/carrusel";
import { obtenerMarca } from "@/services/configuracion";
import { listarNoticiasPublicadas, portadaDe } from "@/services/noticias";
import { traducirTexto } from "@/services/traduccion";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/noticias", t.noticias, t.descripcionNoticias);
}

export default async function PaginaNoticias({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const [slides, noticias, marca] = await Promise.all([
    listarCarruselPublico(),
    listarNoticiasPublicadas(),
    obtenerMarca(),
  ]);

  const [tituloHero, noticiasVista, slidesVista] = await Promise.all([
    traducirTexto(idioma, marca.heroNoticiasTitulo ?? TITULO_HERO_NOTICIAS),
    Promise.all(noticias.map(async (noticia) => ({ ...noticia, titulo: await traducirTexto(idioma, noticia.titulo) }))),
    Promise.all(
      slides.map(async (slide) => ({
        ...slide,
        titulo: await traducirTexto(idioma, slide.titulo),
        href: slide.href ? localizarHref(idioma, slide.href) : slide.href,
      })),
    ),
  ]);

  return (
    <>
      <CarruselNoticias
        titulo={tituloHero}
        etiquetaImagen={idioma === "en" ? "Image" : "Imagen"}
        noticias={slidesVista.map((slide) => ({
          id: slide.id,
          href: slide.href,
          titulo: slide.titulo,
          fecha: "",
          fechaIso: "",
          portada: slide.imagenUrl,
          patrocinado: false,
        }))}
      />
      <div className="noticias-zona">
        <style>{`
          .noticias-zona {
            box-sizing: border-box;
            width: min(72rem, 100%);
            margin: 0 auto;
            padding: 1.75rem 1rem 2.5rem;
          }
          .noticias-cuadros {
            display: flex;
            flex-wrap: wrap;
            justify-content: flex-start;
            align-items: flex-start;
            gap: 1.5rem 1.25rem;
            width: 100%;
            margin: 0;
            padding: 0;
            list-style: none;
          }
          .noticias-cuadros li { flex: 0 1 16rem; width: min(100%, 16rem); }
          @media (max-width: 639px) {
            .noticias-cuadros li { flex-basis: 100%; width: 100%; }
          }
          .noticias-cuadros,
          .noticias-cuadros h2,
          .noticias-patrocinado {
            font-family: var(--font-inter), Inter, sans-serif;
          }
          .noticias-cuadros a { color: inherit; text-decoration: none; }
          .noticias-cuadros img,
          .noticias-hueco {
            display: block;
            width: 100%;
            height: auto;
            aspect-ratio: 1;
            object-fit: cover;
            object-position: center;
            border-radius: 3px;
            background: var(--fondo);
          }
          .noticias-cuadros time {
            display: block;
            margin-top: 0.5rem;
            font-size: 0.8125rem;
            line-height: 1.3;
            color: color-mix(in srgb, var(--texto) 65%, transparent);
          }
          .noticias-cuadros h2 {
            margin: 0.25rem 0 0;
            font-size: 1rem;
            font-weight: 500;
            line-height: 1.3;
            color: var(--titulo);
          }
          .noticias-cuadros a:hover h2 { color: var(--texto); }
          .noticias-patrocinado {
            display: block;
            margin-top: 0.3rem;
            font-size: 0.8125rem;
            font-weight: 500;
            color: var(--color-magenta);
          }
        `}</style>
        {noticiasVista.length === 0 ? (
          <p className="text-texto/70">{t.vacioNoticias}</p>
        ) : (
          <ul className="noticias-cuadros">
            {noticiasVista.map((noticia) => {
              const portada = portadaDe(noticia.imagenes);
              return (
                <li key={noticia.id}>
                  <Link href={localizarHref(idioma, `/noticias/${noticia.slug}`)}>
                    {portada ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={portada} alt="" />
                    ) : (
                      <span className="noticias-hueco" />
                    )}
                    <time dateTime={noticia.fechaPublicacion.toISOString()}>
                      {formatearFecha(noticia.fechaPublicacion, idioma)}
                    </time>
                    <h2>{noticia.titulo}</h2>
                    {noticia.patrocinado ? <span className="noticias-patrocinado">{t.contenidoPatrocinado}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
