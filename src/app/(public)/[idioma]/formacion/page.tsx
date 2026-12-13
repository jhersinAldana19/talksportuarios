import type { Metadata } from "next";
import Link from "next/link";
import { HeroPagina } from "@/components/HeroPagina";
import { JsonLd } from "@/components/JsonLd";
import { ListaCursos } from "@/components/ListaCursos";
import { ui } from "@/i18n/interfaz";
import { formatearFecha } from "@/lib/formato";
import { idiomaDe, ruta, type Idioma, type ParamsIdioma } from "@/lib/idioma";
import { HERO_FORMACION_OFICIAL } from "@/lib/marca";
import { metas } from "@/lib/metas";
import { obtenerContacto, obtenerMarca } from "@/services/configuracion";
import { listarBecasPublicas, listarCursosRecomendados } from "@/services/formacion";
import { listarProximosEventos } from "@/services/eventos";
import { listarTalksPublicados } from "@/services/talks";
import { traducirTexto } from "@/services/traduccion";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/formacion", t.formacion, t.descripcionFormacion);
}

export default async function FormacionPage({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const [cursos, becas, talks, proximos, contacto, marca] = await Promise.all([
    listarCursosRecomendados(),
    listarBecasPublicas(),
    listarTalksPublicados(),
    listarProximosEventos(),
    obtenerContacto(),
    obtenerMarca(),
  ]);
  const recientes = await Promise.all(
    talks.slice(0, 6).map(async (talk) => ({ ...talk, titulo: await traducirTexto(idioma, talk.titulo) })),
  );
  const encontrado = proximos.find((evento) => evento.modalidad === "VIRTUAL");
  const proximo = encontrado
    ? { ...encontrado, titulo: await traducirTexto(idioma, encontrado.titulo) }
    : undefined;
  const cursosVista = await Promise.all(
    cursos.map(async (curso) => ({
      ...curso,
      titulo: await traducirTexto(idioma, curso.titulo),
      resumen: curso.resumen ? await traducirTexto(idioma, curso.resumen) : curso.resumen,
    })),
  );
  const becasVista = await Promise.all(
    becas.map(async (beca) => ({
      ...beca,
      titulo: await traducirTexto(idioma, beca.titulo),
      descripcion: await traducirTexto(idioma, beca.descripcion),
    })),
  );

  const datosCursos = cursosVista.map((curso) => ({
    "@type": "Course",
    name: curso.titulo,
    url: curso.url,
    ...(curso.resumen && { description: curso.resumen }),
    inLanguage: idioma === "en" ? "en" : "es-PE",
    provider: {
      "@type": "Organization",
      name: curso.partner.nombre,
      ...(curso.partner.web && { url: curso.partner.web }),
    },
    ...(curso.gratuito && { isAccessibleForFree: true }),
  }));

  return (
    <>
      <HeroPagina
        titulo={t.formacion}
        imagen={marca.heroFormacionUrl ?? HERO_FORMACION_OFICIAL}
        posicion="50% 24%"
      />
      <div className="formacion">
        <style>{`
          .formacion {
            width: min(72rem, 100%);
            margin: 0 auto;
            padding: 1.75rem 1rem 3.5rem;
          }
          .formacion-bajada {
            margin: 0;
            max-width: 36rem;
            font-size: 0.875rem;
            line-height: 1.5;
            color: var(--texto);
          }
          .formacion-dos {
            display: grid;
            gap: 2.5rem;
            margin-top: 2.25rem;
          }
          .formacion h2 {
            margin: 0;
            font-size: 1rem;
            font-weight: 500;
            line-height: 1.3;
            color: var(--titulo);
          }
          .formacion-vivo p,
          .formacion-seccion p {
            margin: 0.65rem 0 0;
            font-size: 0.875rem;
            line-height: 1.5;
            color: var(--texto);
          }
          .formacion-vivo .fecha {
            margin-top: 1rem;
            font-size: 0.8125rem;
            color: color-mix(in srgb, var(--texto) 62%, transparent);
          }
          .formacion-vivo .titulo-sesion {
            margin-top: 0.25rem;
            font-size: 0.9375rem;
            font-weight: 500;
            line-height: 1.35;
            color: var(--titulo);
          }
          .formacion-vivo .boton,
          .formacion-seccion .boton { margin-top: 1.25rem; }
          .formacion-seccion { margin-top: 2.75rem; }
          .formacion-dos .formacion-seccion { margin-top: 0; }
          .formacion-seccion h3 {
            margin: 0.4rem 0 0;
            font-size: 0.9375rem;
            font-weight: 500;
            line-height: 1.35;
            color: var(--titulo);
          }
          .formacion-cabeza {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 1rem;
          }
          .formacion-lista { margin: 2.75rem 0 0; }
          .formacion-lista ul { margin: 0.85rem 0 0; padding: 0; list-style: none; }
          .formacion-lista a {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 1.5rem;
            padding: 0.7rem 0;
            border-bottom: 1px solid var(--borde);
            font-size: 0.875rem;
            line-height: 1.4;
            color: var(--titulo);
            text-decoration: none;
          }
          .formacion-lista time {
            flex: none;
            font-size: 0.8125rem;
            color: color-mix(in srgb, var(--texto) 62%, transparent);
          }
          @media (min-width: 800px) {
            .formacion-dos {
              grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
              column-gap: 4rem;
              align-items: start;
            }
          }
        `}</style>
        {datosCursos.length > 0 && <JsonLd datos={datosCursos} />}

        <p className="formacion-bajada">{t.formacionBajada}</p>

        <div className="formacion-dos">
          <section className="formacion-vivo" aria-labelledby="talks">
            <h2 id="talks">{t.talksVivo}</h2>
            <p>{t.certificado}</p>
            {proximo ? (
              <>
                <p className="fecha">{formatearFecha(proximo.fecha, idioma)}</p>
                <p className="titulo-sesion">{proximo.titulo}</p>
                <a href={contacto.whatsappUrl} target="_blank" rel="noopener" className="boton">
                  {t.pedirEnlace}
                </a>
              </>
            ) : (
              <>
                <p>{t.prontoTalkVivo}</p>
                <a href={contacto.whatsappUrl} target="_blank" rel="noopener" className="boton">
                  {t.unirmeWhatsapp}
                </a>
              </>
            )}
          </section>

          <section className="formacion-seccion" aria-labelledby="becas">
            <h2 id="becas">{t.becas}</h2>
            <ListaBecas becas={becasVista} whatsappUrl={contacto.whatsappUrl} idioma={idioma} />
          </section>
        </div>

        <section className="formacion-seccion" aria-labelledby="cursos">
          <h2 id="cursos">{t.cursosRecomendados}</h2>
          {cursosVista.length > 0 ? (
            <ListaCursos
              idioma={idioma}
              campana="formacion"
              cursos={cursosVista.flatMap((curso) =>
                curso.partner.slug
                  ? [
                      {
                        id: curso.id,
                        slug: curso.slug,
                        titulo: curso.titulo,
                        url: curso.url,
                        resumen: curso.resumen,
                        aliadoNombre: curso.partner.nombre,
                        aliadoSlug: curso.partner.slug,
                        relacionComercial: curso.partner.relacionComercial,
                      },
                    ]
                  : [],
              )}
            />
          ) : (
            <p className="mt-3 text-texto/75">{t.prontoCursos}</p>
          )}
        </section>

        <section className="formacion-lista" aria-labelledby="revive">
          <div className="formacion-cabeza">
            <h2 id="revive">{t.reviveTalks}</h2>
            <Link href={ruta(idioma, "/talks")} className="enlace">
              {t.verTodosTalks}
            </Link>
          </div>
          {recientes.length > 0 && (
            <ul>
              {recientes.map((talk) => (
                <li key={talk.id}>
                  <Link href={ruta(idioma, `/talks/${talk.slug}`)}>
                    <span>{talk.titulo}</span>
                    <time dateTime={talk.fechaPublicacion.toISOString()}>
                      {formatearFecha(talk.fechaPublicacion, idioma)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function ListaBecas({
  becas,
  whatsappUrl,
  idioma,
}: {
  whatsappUrl: string;
  idioma: Idioma;
  becas: {
    id: string;
    titulo: string;
    descripcion: string;
    fecha: Date | null;
    estado: string;
    partner: { nombre: string; slug: string | null };
  }[];
}) {
  if (becas.length === 0) {
    return <p className="mt-3 text-texto/75">{ui(idioma).sinSorteo}</p>;
  }

  const destacada = becas.find((beca) => beca.estado === "PROXIMA") ?? becas[0];
  const resto = becas.filter((beca) => beca.id !== destacada.id);

  return (
    <>
      <article className="mt-4">
        <p className="text-sm text-texto/70">{lineaBeca(destacada, idioma)}</p>
        <h3>{destacada.titulo}</h3>
        <p className="mt-2 text-texto/80">{destacada.descripcion}</p>
      </article>
      {resto.length > 0 && (
        <ul className="mt-4 border-t border-borde">
          {resto.map((beca) => (
            <li key={beca.id} className="border-b border-borde py-3">
              <p className="text-sm text-texto/70">{lineaBeca(beca, idioma)}</p>
              <p className="mt-1 text-sm font-medium text-titulo">{beca.titulo}</p>
            </li>
          ))}
        </ul>
      )}
      <a href={whatsappUrl} target="_blank" rel="noopener" className="boton mt-5">
        {ui(idioma).enterarmeBecas}
      </a>
    </>
  );
}

function lineaBeca(
  beca: { estado: string; fecha: Date | null; partner: { nombre: string; slug: string | null } },
  idioma: Idioma,
) {
  const t = ui(idioma);
  const partes = [
    beca.estado === "PROXIMA" ? t.proximo : t.realizado,
    beca.fecha ? formatearFecha(beca.fecha, idioma) : null,
    beca.partner.slug ? beca.partner.nombre : null,
  ].filter((parte) => parte);
  return partes.join(", ");
}
