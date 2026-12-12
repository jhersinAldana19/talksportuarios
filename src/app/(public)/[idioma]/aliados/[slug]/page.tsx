import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ListaCursos } from "@/components/ListaCursos";
import { Logo } from "@/components/Logo";
import { ui } from "@/i18n/interfaz";
import { obtenerContacto, obtenerMarca } from "@/services/configuracion";
import { formatearFecha } from "@/lib/formato";
import { idiomaDe, ruta, type ParamsIdiomaSlug } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import { enlaceConUtm } from "@/lib/utm";
import { listarSlugsAliados, obtenerAliadoPorSlug } from "@/services/aliados";
import { traducirTexto } from "@/services/traduccion";

export async function generateStaticParams() {
  const slugs = await listarSlugsAliados();
  return slugs.map((slug) => ({ slug }));
}

export const instant = false;

export async function generateMetadata({ params }: ParamsIdiomaSlug): Promise<Metadata> {
  const { slug, idioma: idiomaParam } = await params;
  const idioma = idiomaDe(idiomaParam);
  const aliado = await obtenerAliadoPorSlug(slug);
  if (!aliado?.slug) return {};

  const crudo = aliado.frase ?? aliado.descripcion ?? `Alianza de Talks Portuarios con ${aliado.nombre}.`;
  const description = await traducirTexto(idioma, crudo);
  return metas(idioma, `/aliados/${aliado.slug}`, `${SITIO.nombre} × ${aliado.nombre}`, description);
}

export default async function AliadoPage({ params }: ParamsIdiomaSlug) {
  const { slug, idioma: idiomaParam } = await params;
  const idioma = idiomaDe(idiomaParam);
  const t = ui(idioma);
  const [aliado, marca, contacto] = await Promise.all([
    obtenerAliadoPorSlug(slug),
    obtenerMarca(),
    obtenerContacto(),
  ]);
  if (!aliado?.slug) notFound();
  const slugAliado = aliado.slug;
  const [frase, descripcion, beneficios, cursosVista, becasVista] = await Promise.all([
    aliado.frase ? traducirTexto(idioma, aliado.frase) : Promise.resolve(aliado.frase),
    aliado.descripcion ? traducirTexto(idioma, aliado.descripcion) : Promise.resolve(aliado.descripcion),
    Promise.all(aliado.beneficios.map((beneficio) => traducirTexto(idioma, beneficio))),
    Promise.all(
      aliado.cursos.map(async (curso) => ({
        ...curso,
        titulo: await traducirTexto(idioma, curso.titulo),
        resumen: curso.resumen ? await traducirTexto(idioma, curso.resumen) : curso.resumen,
      })),
    ),
    Promise.all(
      aliado.becas.map(async (beca) => ({
        ...beca,
        titulo: await traducirTexto(idioma, beca.titulo),
        descripcion: await traducirTexto(idioma, beca.descripcion),
      })),
    ),
  ]);

  const pagina = `${SITIO.url}${ruta(idioma, `/aliados/${slugAliado}`)}`;
  const idOrganizacion = `${pagina}#organizacion`;
  const logo = aliado.logoUrl
    ? aliado.logoUrl.startsWith("http")
      ? aliado.logoUrl
      : `${SITIO.url}${aliado.logoUrl}`
    : undefined;
  const rel = aliado.relacionComercial ? "sponsored noopener" : "noopener";

  const organizacion = {
    "@type": "Organization",
    "@id": idOrganizacion,
    name: aliado.nombre,
    ...(aliado.web && { url: aliado.web }),
    ...(logo && { logo }),
    ...(descripcion && { description: descripcion }),
    memberOf: { "@type": "Organization", name: SITIO.nombre, url: SITIO.url },
  };

  const cursos = cursosVista.map((curso) => ({
    "@type": "Course",
    name: curso.titulo,
    url: curso.url,
    ...(curso.resumen && { description: curso.resumen }),
    inLanguage: idioma === "en" ? "en" : "es-PE",
    provider: { "@id": idOrganizacion },
    ...(curso.gratuito && { isAccessibleForFree: true }),
  }));

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <JsonLd datos={{ "@context": "https://schema.org", "@graph": [organizacion, ...cursos] }} />

      <nav aria-label={t.ruta} className="mb-8 text-sm">
        <Link href={ruta(idioma, "/aliados")} className="enlace">
          {t.aliados}
        </Link>
      </nav>

      <header>
        <div className="flex flex-wrap items-center gap-4">
          <Logo logoUrl={marca.logoUrl} logoContrasteUrl={marca.logoContrasteUrl} />
          <span aria-hidden="true" className="text-2xl text-texto/40">
            ×
          </span>
          {aliado.logoUrl && (
            <img src={aliado.logoUrl} alt={aliado.nombre} className="h-12 w-auto max-w-48 object-contain sm:h-16" />
          )}
        </div>
        <h1 className="mt-6 max-w-3xl text-3xl font-light text-titulo sm:text-4xl">
          {SITIO.nombre} × {aliado.nombre}
        </h1>
        {frase && <p className="mt-3 max-w-prose leading-relaxed text-texto/80">{frase}</p>}
        {aliado.relacionComercial && <p className="mt-2 text-sm text-magenta">{t.contenidoPatrocinado}</p>}
        {descripcion && (
          <p className="mt-6 max-w-prose leading-relaxed text-texto/85">{descripcion}</p>
        )}
        {aliado.web && (
          <a href={enlaceConUtm(aliado.web, slugAliado, "sitio")} target="_blank" rel={rel} className="enlace mt-4">
            {t.visitar(aliado.nombre)}
          </a>
        )}
      </header>

      {beneficios.length > 0 && (
        <section className="mt-10" aria-labelledby="beneficios">
          <h2 id="beneficios" className="text-2xl font-light text-titulo">
            {t.paraComunidad}
          </h2>
          <ul className="mt-4 border-t border-borde">
            {beneficios.map((beneficio) => (
              <li key={beneficio} className="border-b border-borde py-4 text-texto/85">
                {beneficio}
              </li>
            ))}
          </ul>
        </section>
      )}

      {cursosVista.length > 0 && (
        <section className="mt-10" aria-labelledby="cursos">
          <h2 id="cursos" className="text-lg font-light text-titulo">
            {t.cursosRecomendados}
          </h2>
          <ListaCursos
            idioma={idioma}
            campana={slugAliado}
            cursos={cursosVista.map((curso) => ({
              id: curso.id,
              slug: curso.slug,
              titulo: curso.titulo,
              url: curso.url,
              resumen: curso.resumen,
              relacionComercial: aliado.relacionComercial,
            }))}
          />
        </section>
      )}

      <section className="mt-10" aria-labelledby="becas">
        <h2 id="becas" className="text-lg font-light text-titulo">
          {t.becas}
        </h2>
        {becasVista.length > 0 ? (
          <ul className="mt-4 border-t border-borde">
            {becasVista.map((beca) => (
              <li key={beca.id} className="border-b border-borde py-4">
                <p className="text-sm text-texto/70">
                  {beca.estado === "PROXIMA" ? t.proximo : t.realizado}
                  {beca.fecha ? ` · ${formatearFecha(beca.fecha, idioma)}` : ""}
                </p>
                <h3 className="mt-1 font-medium text-titulo">{beca.titulo}</h3>
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-texto/80">{beca.descripcion}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 max-w-prose text-texto/75">
            {t.sinSorteoAliado}
          </p>
        )}
        <a href={contacto.whatsappUrl} target="_blank" rel="noopener" className="boton mt-6">
          {t.enterarmeBecas}
        </a>
      </section>
    </article>
  );
}
