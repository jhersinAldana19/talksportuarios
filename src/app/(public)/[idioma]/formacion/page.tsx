import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ListaCursos } from "@/components/ListaCursos";
import { ui } from "@/i18n/interfaz";
import { formatearFecha } from "@/lib/formato";
import { idiomaDe, ruta, type Idioma, type ParamsIdioma } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { obtenerContacto } from "@/services/configuracion";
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
  const [cursos, becas, talks, proximos, contacto] = await Promise.all([
    listarCursosRecomendados(),
    listarBecasPublicas(),
    listarTalksPublicados(),
    listarProximosEventos(),
    obtenerContacto(),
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      {datosCursos.length > 0 && <JsonLd datos={datosCursos} />}

      <header className="max-w-2xl">
        <h1 className="text-3xl font-light text-titulo sm:text-4xl">{t.formacionTitulo}</h1>
        <p className="mt-4 max-w-prose text-lg leading-relaxed text-texto/80">{t.formacionBajada}</p>
      </header>

      <section className="mt-12 bg-marino px-6 py-12 text-claro sm:px-10" aria-labelledby="talks">
        <div className="max-w-2xl">
          <h2 id="talks" className="text-2xl font-light sm:text-3xl">
            {t.talksVivo}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-claro/85">{t.certificado}</p>
          {proximo ? (
            <>
              <p className="mt-8 text-sm text-claro/70">{formatearFecha(proximo.fecha, idioma)}</p>
              <p className="mt-2 text-xl font-light leading-snug sm:text-2xl">{proximo.titulo}</p>
              <a href={contacto.whatsappUrl} target="_blank" rel="noopener" className="boton mt-8">
                {t.pedirEnlace}
              </a>
            </>
          ) : (
            <>
              <p className="mt-8 text-lg leading-relaxed">
                {t.prontoTalkVivo}
              </p>
              <a href={contacto.whatsappUrl} target="_blank" rel="noopener" className="boton mt-8">
                {t.unirmeWhatsapp}
              </a>
            </>
          )}
        </div>
      </section>

      <section className="max-w-3xl py-12" aria-labelledby="cursos">
        <h2 id="cursos" className="text-2xl font-light text-titulo">
          {t.cursosRecomendados}
        </h2>
        {cursosVista.length > 0 ? (
          <ListaCursos
            idioma={idioma}
            campana="formacion"
            programa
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
          <p className="mt-6 text-texto/75">{t.prontoCursos}</p>
        )}
      </section>

      <section className="max-w-2xl py-12" aria-labelledby="becas">
        <h2 id="becas" className="text-2xl font-light text-titulo">
          {t.becas}
        </h2>
        <ListaBecas becas={becasVista} whatsappUrl={contacto.whatsappUrl} idioma={idioma} />
      </section>

      <section className="border-t border-borde py-12" aria-labelledby="revive">
        <div className="flex items-baseline justify-between gap-6">
          <h2 id="revive" className="text-2xl font-light text-titulo">
            {t.reviveTalks}
          </h2>
          <Link href={ruta(idioma, "/talks")} className="enlace shrink-0">
            {t.verTodosTalks}
          </Link>
        </div>
        {recientes.length > 0 && (
          <ul className="mt-6 border-t border-borde">
            {recientes.map((talk) => (
              <li key={talk.id} className="border-b border-borde">
                <Link
                  href={ruta(idioma, `/talks/${talk.slug}`)}
                  className="flex items-baseline justify-between gap-6 py-5"
                >
                  <span className="font-medium leading-snug text-titulo">{talk.titulo}</span>
                  <span className="shrink-0 text-sm text-texto/60">{formatearFecha(talk.fechaPublicacion, idioma)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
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
      <article className="mt-8">
        <p className="text-sm text-texto/70">{lineaBeca(destacada, idioma)}</p>
        <h3 className="mt-2 text-xl font-light leading-snug text-titulo">{destacada.titulo}</h3>
        <p className="mt-4 max-w-prose leading-relaxed text-texto/80">{destacada.descripcion}</p>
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
      <a href={whatsappUrl} target="_blank" rel="noopener" className="boton mt-8">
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
