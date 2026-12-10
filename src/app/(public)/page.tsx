import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DestacadosCarrusel } from "@/components/DestacadosCarrusel";
import { FranjaSecciones } from "@/components/FranjaSecciones";
import { JsonLd } from "@/components/JsonLd";
import { ETIQUETA_MODALIDAD, ETIQUETA_NIVEL, ETIQUETA_SERIE, etiquetaSerieEdicion, formatearFecha, miniaturaYoutube, partesFecha } from "@/lib/formato";
import { SUBTITULO_HERO_OFICIAL, TITULO_HERO_OFICIAL, type MarcaSitio } from "@/lib/marca";
import { SITIO } from "@/lib/sitio";
import { obtenerContacto, obtenerMarca } from "@/services/configuracion";
import { Serie } from "@/generated/prisma/enums";
import { listarDestacadosInicio } from "@/services/destacados";
import { listarProximosEventos, type EventoConRelaciones } from "@/services/eventos";
import { listarNoticiasRecientes, portadaDe } from "@/services/noticias";
import { listarPartnersActivos } from "@/services/partners";
import { listarTalksPublicados } from "@/services/talks";

function textosInicio(marca: Pick<MarcaSitio, "heroTitulo" | "heroSubtitulo">) {
  return {
    titulo: marca.heroTitulo ?? TITULO_HERO_OFICIAL,
    descripcion: marca.heroSubtitulo ?? SUBTITULO_HERO_OFICIAL,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: `Portal del sector marítimo-portuario | ${SITIO.nombre}` },
    description: SITIO.descripcion,
    alternates: { canonical: "/" },
    openGraph: {
      title: `Portal del sector marítimo-portuario | ${SITIO.nombre}`,
      description: SITIO.descripcion,
      url: "/",
    },
  };
}

export default async function InicioPage() {
  const [talks, eventos, partners, destacados, marca, contacto, noticias] = await Promise.all([
    listarTalksPublicados(),
    listarProximosEventos(),
    listarPartnersActivos(),
    listarDestacadosInicio(),
    obtenerMarca(),
    obtenerContacto(),
    listarNoticiasRecientes(3),
  ]);

  const ultimos = talks.slice(0, 3);
  const { titulo, descripcion } = textosInicio(marca);

  const logos = partners.flatMap((partner) => {
    const src = partner.logoUrl ?? logoLocal(partner.nombre);
    return src
      ? [{ id: partner.id, nombre: partner.nombre, web: partner.web, slug: partner.slug, estado: partner.estado, nivel: partner.nivel, src }]
      : [];
  });

  return (
    <>
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Portal del sector marítimo-portuario",
          description: SITIO.descripcion,
          url: SITIO.url,
          inLanguage: "es-PE",
          isPartOf: { "@type": "WebSite", name: SITIO.nombre, url: SITIO.url },
        }}
      />
      <section className="relative isolate flex min-h-[20rem] w-full min-w-0 items-center py-8 sm:min-h-[22rem] lg:min-h-[24rem]">
        <Image
          src={marca.heroUrl}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[64%_center] md:object-[72%_center]"
          unoptimized={marca.heroUrl.startsWith("http")}
        />
        <div aria-hidden className="absolute inset-0" style={{ background: "rgb(8 9 29 / 0.34)" }} />
        <style>{`
          .boton.boton-hero-secundario {
            background: var(--color-claro);
            color: var(--color-marino);
            border: 0;
          }
          .boton.boton-hero-secundario:hover {
            background: color-mix(in srgb, var(--color-claro) 86%, var(--color-marino));
            color: var(--color-marino);
          }
        `}</style>
        <div className="relative mx-auto flex w-full min-w-0 max-w-6xl flex-col px-4">
          <h1 className="max-w-xl text-3xl font-light leading-[1.17] text-claro sm:text-5xl">
            {titulo}
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-claro/85 sm:mt-5 sm:text-base">
            {descripcion}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link href="/talks" className="boton">
              Ver últimos Talks
            </Link>
            <a href="https://tecportglobal.com/" target="_blank" rel="noopener" className="boton boton-hero-secundario">
              Soluciones para la industria portuaria
            </a>
          </div>
        </div>
      </section>

      <FranjaSecciones />

      <section className="inicio-marco">
          <style>{`
            .inicio-marco {
              box-sizing: border-box;
              width: min(72rem, 100%);
              margin: 2rem auto 0;
              padding: 0 1rem 2.5rem;
            }
            .inicio-marco-grid {
              display: flex;
              flex-direction: column;
              gap: 2.5rem;
            }
            .inicio-marco-izq,
            .inicio-marco-der { display: contents; }
            .inicio-bloque-noticias { order: 1; }
            .inicio-bloque-eventos { order: 2; }
            .inicio-bloque-abajo { order: 3; }
            .inicio-abajo {
              display: grid;
              gap: 2rem;
              align-items: start;
            }
            @media (min-width: 1024px) {
              .inicio-marco-grid {
                display: grid;
                grid-template-columns: minmax(0, 1fr) 18rem;
                gap: 0 1.5rem;
                align-items: start;
              }
              .inicio-marco-izq,
              .inicio-marco-der {
                display: flex;
                flex-direction: column;
                gap: 2.5rem;
                min-width: 0;
              }
              .inicio-bloque-noticias,
              .inicio-bloque-eventos,
              .inicio-bloque-abajo { order: 0; }
              .inicio-abajo { grid-template-columns: minmax(0, 1.15fr) minmax(16rem, 0.85fr); }
            }
            .inicio-noticias-lado { min-width: 0; }
            .inicio-noticias {
              display: flex;
              flex-wrap: wrap;
              justify-content: flex-start;
              align-items: flex-start;
              gap: 1.5rem 1.25rem;
              margin: 1rem 0 0;
              padding: 0;
              list-style: none;
            }
            .inicio-noticias li { flex: 0 1 16rem; width: min(100%, 16rem); }
            @media (max-width: 639px) {
              .inicio-noticias li { flex-basis: 100%; width: 100%; }
            }
            .inicio-noticias a { color: inherit; text-decoration: none; }
            .inicio-noticias img {
              display: block;
              width: 100%;
              height: auto;
              aspect-ratio: 1;
              object-fit: cover;
              object-position: center;
              border-radius: 3px;
            }
            .inicio-noticias time {
              display: block;
              margin-top: 0.5rem;
              font-size: 0.8125rem;
              line-height: 1.3;
              color: color-mix(in srgb, var(--texto) 65%, transparent);
            }
            .inicio-noticias h3 {
              margin: 0.25rem 0 0;
              font-size: 1rem;
              font-weight: 500;
              line-height: 1.3;
              color: var(--titulo);
            }
            .inicio-noticias a:hover h3 { color: var(--color-magenta); }
          `}</style>
          <div className="inicio-marco-grid">
          <div className="inicio-marco-izq">
          <div className="inicio-noticias-lado inicio-bloque-noticias">
          {noticias.length > 0 ? (
          <>
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="inicio-noticias-titulo" className="text-2xl font-light text-titulo">
              Noticias
            </h2>
            <Link href="/noticias" className="text-sm font-semibold text-magenta hover:text-magenta-oscuro">
              Ver todas
            </Link>
          </div>
          <ul className="inicio-noticias">
            {noticias.map((noticia) => {
              const portada = portadaDe(noticia.imagenes);
              return (
                <li key={noticia.id}>
                  <Link href={`/noticias/${noticia.slug}`}>
                    {portada ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={portada} alt="" />
                    ) : null}
                    <time dateTime={noticia.fechaPublicacion.toISOString()}>
                      {formatearFecha(noticia.fechaPublicacion)}
                    </time>
                    <h3>{noticia.titulo}</h3>
                  </Link>
                </li>
              );
            })}
          </ul>
          </>
          ) : (
          <h2 id="inicio-noticias-titulo" className="sr-only">Próximos eventos</h2>
          )}
          </div>
          <div className="inicio-bloque-abajo inicio-abajo">
          <div>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-light text-titulo">Últimos Talks</h2>
            <Link href="/talks" className="text-sm font-semibold text-magenta hover:text-magenta-oscuro">
              Ver todos
            </Link>
          </div>
          {ultimos.length > 0 ? (
            <ul className="mt-4 border-t border-borde">
              {ultimos.map((talk) => (
                <li key={talk.id} className="border-b border-borde">
                  <Link href={`/talks/${talk.slug}`} className="flex gap-4 py-4">
                    <Image
                      src={miniaturaYoutube(talk.youtubeId)}
                      alt=""
                      width={160}
                      height={90}
                      className="aspect-video w-24 shrink-0 rounded-[10px] object-cover sm:w-28"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm text-texto/60">{etiquetaSerieEdicion(talk.serie, talk.edicion)}</span>
                      <span className="mt-1 block font-medium leading-snug text-titulo">{talk.titulo}</span>
                      <span className="mt-1 block text-sm text-texto/70">
                        {talk.invitados.length > 0
                          ? talk.invitados.map((invitado) => invitado.nombre).join(", ")
                          : formatearFecha(talk.fechaPublicacion)}
                      </span>
                      {talk.patrocinado && (
                        <span className="mt-1 block text-sm text-magenta">Contenido patrocinado</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-texto/70">Todavía no hay Talks publicados.</p>
          )}
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2" aria-label="Series">
            {(Object.keys(ETIQUETA_SERIE) as Serie[]).map((serie) => (
              <li key={serie}>
                <Link href={`/talks#${serie}`} className="text-sm font-medium text-texto/60 hover:text-magenta">
                  {ETIQUETA_SERIE[serie]}
                </Link>
              </li>
            ))}
          </ul>

          </div>
          <DestacadosCarrusel slides={destacados} />
          </div>
          </div>
          <div className="inicio-marco-der">
          <div className="inicio-bloque-eventos">
            <h2 className="text-2xl font-light text-titulo">Próximos eventos</h2>
            {eventos.length > 0 ? (
              <div className="mt-4 space-y-4">
                {eventos.map((evento) => (
                  <EventoAgenda key={evento.id} evento={evento} />
                ))}
              </div>
            ) : (
              <p className="mt-4 text-texto/70">Pronto anunciaremos el próximo evento.</p>
            )}
            <Link href="/eventos" className="enlace mt-6">
              Todos los eventos
            </Link>
          </div>
          </div>
          </div>
        </section>

      {logos.length > 0 && <CintaLogos logos={logos} />}

      <BandaCierre evento={eventos[0]} whatsappUrl={contacto.whatsappUrl} />
    </>
  );
}

function logoLocal(nombre: string): string | null {
  if (nombre === "TECPORT") return "/partners/tecport.webp";
  if (nombre === "COEX PUCP") return "/partners/coex-pucp.webp";
  if (nombre === "Sarmiento Academia") return "/partners/sarmiento.webp";
  return null;
}

type LogoCinta = {
  id: string;
  nombre: string;
  web: string | null;
  slug: string | null;
  estado: string;
  nivel: keyof typeof ETIQUETA_NIVEL;
  src: string;
};

function grupoCinta(logos: LogoCinta[]) {
  const veces = Math.max(1, Math.ceil(14 / logos.length));
  return Array.from({ length: veces }, () => logos).flat();
}

function CintaLogos({ logos }: { logos: LogoCinta[] }) {
  const grupo = grupoCinta(logos);
  const duracion = Math.max(36, grupo.length * 4);
  return (
    <section aria-label="Partners y aliados" className="cinta-aliados">
      <style>{`
        .cinta-aliados { padding: 1.75rem 0 2rem; }
        .cinta-aliados-ventana {
          overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
        }
        .cinta-aliados-pista {
          display: flex;
          gap: 3.75rem;
          width: max-content;
          margin: 0;
          padding: 0;
          list-style: none;
          animation: cinta-aliados ${duracion}s linear infinite;
        }
        .cinta-aliados-ventana:hover .cinta-aliados-pista { animation-play-state: paused; }
        .cinta-aliados-pista li { flex: none; width: 11.5rem; padding: 0 1.25rem; }
        .cinta-aliados-pista a, .cinta-aliados-pista span { display: block; text-decoration: none; }
        .cinta-aliados-pista img {
          display: block;
          height: 3.25rem;
          width: 100%;
          margin: 0 auto;
          object-fit: contain;
        }
        .cinta-aliados-pista a:focus-visible { outline: 2px solid var(--color-magenta); outline-offset: 4px; }
        @keyframes cinta-aliados {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .cinta-aliados-ventana { mask-image: none; }
          .cinta-aliados-pista {
            animation: none;
            width: auto;
            max-width: 56rem;
            margin: 0 auto;
            flex-wrap: wrap;
            justify-content: center;
          }
          .cinta-aliados-pista li[aria-hidden="true"] { display: none; }
        }
      `}</style>
      <h2 className="sr-only">Partners y aliados</h2>
      <div className="cinta-aliados-ventana">
        <ul className="cinta-aliados-pista">
          {grupo.map((partner, indice) => {
            const copia = indice >= logos.length;
            return (
              <li key={`${partner.id}-${indice}`} aria-hidden={copia || undefined}>
                <PiezaLogo partner={partner} copia={copia} />
              </li>
            );
          })}
          {grupo.map((partner, indice) => (
            <li key={`${partner.id}-copia-${indice}`} aria-hidden="true">
              <PiezaLogo partner={partner} copia />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PiezaLogo({ partner, copia = false }: { partner: LogoCinta; copia?: boolean }) {
  const logo = <LogoPartner nombre={partner.nombre} src={partner.src} nivel={partner.nivel} copia={copia} />;
  const ficha = partner.estado === "PUBLICADO" && partner.slug ? `/aliados/${partner.slug}` : null;
  if (ficha) {
    return (
      <Link href={ficha} tabIndex={copia ? -1 : undefined}>
        {logo}
      </Link>
    );
  }
  if (partner.web) {
    return (
      <a href={partner.web} target="_blank" rel="noopener" tabIndex={copia ? -1 : undefined}>
        {logo}
      </a>
    );
  }
  return logo;
}

function LogoPartner({
  nombre,
  src,
  nivel,
  copia = false,
}: {
  nombre: string;
  src: string;
  nivel: keyof typeof ETIQUETA_NIVEL;
  copia?: boolean;
}) {
  const etiqueta = ETIQUETA_NIVEL[nivel];
  return (
    <span className="block text-center">
      <img src={src} alt={copia ? "" : nombre} />
      {etiqueta ? <span className="mt-2 block text-[0.68rem] text-texto/55">{etiqueta}</span> : null}
    </span>
  );
}

function BandaCierre({ evento, whatsappUrl }: { evento: EventoConRelaciones | undefined; whatsappUrl: string }) {
  if (!evento) {
    return (
      <section className="border-t border-borde bg-suave">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-titulo">Únete a la comunidad</p>
          <a href={whatsappUrl} target="_blank" rel="noopener" className="boton shrink-0">
            Unirme al WhatsApp
          </a>
        </div>
      </section>
    );
  }

  const fecha = partesFecha(evento.fecha);

  return (
    <section className="border-t border-borde bg-suave">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0">
          <span className="text-sm text-texto/70">
            {fecha.dia} {fecha.mes.toLocaleLowerCase("es-PE")}
          </span>
          <span className="mt-1 block font-medium leading-snug text-titulo">{evento.titulo}</span>
        </p>
        {evento.linkInscripcion ? (
          <a href={evento.linkInscripcion} target="_blank" rel="noopener" className="boton shrink-0">
            Inscribirme
          </a>
        ) : (
          <Link href="/eventos" className="boton shrink-0">
            Ver eventos
          </Link>
        )}
      </div>
    </section>
  );
}

function EventoAgenda({ evento }: { evento: EventoConRelaciones }) {
  const fecha = partesFecha(evento.fecha);

  return (
    <article className="rounded-[10px] border border-borde p-5">
      <p className="text-titulo">
        <span className="block text-4xl font-light leading-none">{fecha.dia.padStart(2, "0")}</span>
        <span className="mt-1 block text-[0.68rem] font-semibold tracking-[0.14em] text-texto/60 uppercase">{fecha.mes}</span>
      </p>
      <p className="mt-3 text-sm text-texto/70">{ETIQUETA_MODALIDAD[evento.modalidad]}</p>
      <h3 className="mt-1 font-medium leading-snug text-titulo">{evento.titulo}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-texto/80">{evento.descripcion}</p>
      {evento.linkInscripcion ? (
        <a href={evento.linkInscripcion} target="_blank" rel="noopener" className="boton mt-5">
          Inscribirme
        </a>
      ) : (
        <Link href="/eventos" className="enlace mt-5">
          Ver eventos
        </Link>
      )}
    </article>
  );
}
