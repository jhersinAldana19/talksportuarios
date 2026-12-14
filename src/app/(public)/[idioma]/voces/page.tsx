import type { Metadata } from "next";
import Link from "next/link";
import { HeroPagina } from "@/components/HeroPagina";
import { ui } from "@/i18n/interfaz";
import { formatearFecha } from "@/lib/formato";
import { idiomaDe, ruta, type ParamsIdioma } from "@/lib/idioma";
import { HERO_VOCES_OFICIAL } from "@/lib/marca";
import { metas } from "@/lib/metas";
import { extractoDe, listarArticulosPublicados, portadaDe } from "@/services/articulos";
import { obtenerMarca } from "@/services/configuracion";
import { traducirTexto } from "@/services/traduccion";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/voces", t.voces, t.descripcionVoces);
}

export default async function PaginaVoces({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const [publicados, marca] = await Promise.all([listarArticulosPublicados(), obtenerMarca()]);
  const articulos = await Promise.all(
    publicados.map(async (articulo) => ({
      ...articulo,
      titulo: await traducirTexto(idioma, articulo.titulo),
      extracto: await traducirTexto(idioma, extractoDe(articulo)),
    })),
  );

  return (
    <>
      <HeroPagina titulo={t.voces} imagen={marca.heroVocesUrl ?? HERO_VOCES_OFICIAL} posicion="50% 42%" />
      <div className="voces">
        <style>{`
          .voces {
            width: min(72rem, 100%);
            margin: 0 auto;
            padding: 1.75rem 1rem 3.5rem;
          }
          .voces-bajada {
            margin: 0 0 1.75rem;
            max-width: 36rem;
            font-size: 0.875rem;
            line-height: 1.6;
          }
          .voces-lista { margin: 0; padding: 0; list-style: none; }
          .voces-lista li { border-top: 1px solid var(--borde); }
          .voces-lista a {
            display: grid;
            gap: 1rem;
            padding: 1.25rem 0;
            color: inherit;
            text-decoration: none;
          }
          .voces-lista img {
            display: block;
            width: 100%;
            height: auto;
            aspect-ratio: 16 / 9;
            object-fit: cover;
            border-radius: 3px;
          }
          .voces-lista time {
            display: block;
            font-size: 0.8125rem;
            line-height: 1.3;
            color: color-mix(in srgb, var(--texto) 65%, transparent);
          }
          .voces-lista h2 {
            margin: 0.3rem 0 0;
            font-size: 1.125rem;
            font-weight: 500;
            line-height: 1.3;
            color: var(--titulo);
          }
          .voces-lista p {
            margin: 0.4rem 0 0;
            max-width: 40rem;
            font-size: 0.875rem;
            line-height: 1.55;
            color: color-mix(in srgb, var(--texto) 80%, transparent);
          }
          .voces-patrocinado {
            display: block;
            margin-top: 0.45rem;
            font-size: 0.875rem;
            font-weight: 500;
            color: color-mix(in srgb, var(--texto) 62%, transparent);
          }
          .voces-lista a:hover h2 { color: var(--texto); }
          @media (min-width: 720px) {
            .voces-lista a {
              grid-template-columns: 16rem minmax(0, 1fr);
              gap: 1.5rem;
              align-items: center;
            }
            .voces-lista img { aspect-ratio: 3 / 2; }
          }
        `}</style>
        <p className="voces-bajada text-texto/80">{t.vocesBajada}</p>
        {articulos.length === 0 ? (
          <p className="text-texto/75">{t.vocesVacio}</p>
        ) : (
          <ul className="voces-lista">
            {articulos.map((articulo) => {
              const portada = portadaDe(articulo.imagenes);
              return (
                <li key={articulo.id}>
                  <Link href={ruta(idioma, `/voces/${articulo.slug}`)}>
                    {portada ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={portada} alt="" />
                    ) : null}
                    <span>
                      <time dateTime={articulo.fechaPublicacion.toISOString()}>
                        {formatearFecha(articulo.fechaPublicacion, idioma)}
                      </time>
                      <h2>{articulo.titulo}</h2>
                      {articulo.extracto ? <p>{articulo.extracto}</p> : null}
                      {articulo.patrocinado ? <span className="voces-patrocinado">{t.contenidoPatrocinado}</span> : null}
                    </span>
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
