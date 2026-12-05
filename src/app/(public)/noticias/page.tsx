import type { Metadata } from "next";
import Link from "next/link";
import { CarruselNoticias } from "@/components/CarruselNoticias";
import { formatearFecha } from "@/lib/formato";
import { TITULO_HERO_NOTICIAS } from "@/lib/marca";
import { listarCarruselPublico } from "@/services/carrusel";
import { obtenerMarca } from "@/services/configuracion";
import { listarNoticiasPublicadas, portadaDe } from "@/services/noticias";

export const metadata: Metadata = {
  title: "Noticias",
  description:
    "Notas de Talks Portuarios sobre el sector marítimo-portuario peruano: visitas, encuentros y lo que ocurre en la comunidad.",
  alternates: { canonical: "/noticias" },
  openGraph: { url: "/noticias" },
};

export default async function PaginaNoticias() {
  const [slides, noticias, marca] = await Promise.all([
    listarCarruselPublico(),
    listarNoticiasPublicadas(),
    obtenerMarca(),
  ]);

  return (
    <>
      <CarruselNoticias
        titulo={marca.heroNoticiasTitulo ?? TITULO_HERO_NOTICIAS}
        noticias={slides.map((slide) => ({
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
          .noticias-cuadros a:hover h2 { color: var(--color-magenta); }
          .noticias-patrocinado {
            display: block;
            margin-top: 0.3rem;
            font-size: 0.8125rem;
            font-weight: 500;
            color: var(--color-magenta);
          }
        `}</style>
        {noticias.length === 0 ? (
          <p className="text-texto/70">Todavía no hay notas publicadas.</p>
        ) : (
          <ul className="noticias-cuadros">
            {noticias.map((noticia) => {
              const portada = portadaDe(noticia.imagenes);
              return (
                <li key={noticia.id}>
                  <Link href={`/noticias/${noticia.slug}`}>
                    {portada ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={portada} alt="" />
                    ) : (
                      <span className="noticias-hueco" />
                    )}
                    <time dateTime={noticia.fechaPublicacion.toISOString()}>
                      {formatearFecha(noticia.fechaPublicacion)}
                    </time>
                    <h2>{noticia.titulo}</h2>
                    {noticia.patrocinado ? <span className="noticias-patrocinado">Contenido patrocinado</span> : null}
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
