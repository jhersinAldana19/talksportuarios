import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AnimacionHero } from "@/components/AnimacionHero";
import { DestacadosCarrusel } from "@/components/DestacadosCarrusel";
import { JsonLd } from "@/components/JsonLd";
import { ui } from "@/i18n/interfaz";
import { formatearFecha, partesFecha } from "@/lib/formato";
import { idiomaDe, localizarHref, ruta, type Idioma, type ParamsIdioma } from "@/lib/idioma";
import { HERO_PRINCIPAL_OFICIAL, SUBTITULO_HERO_OFICIAL, TITULO_HERO_OFICIAL } from "@/lib/marca";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import { obtenerContacto, obtenerMarca } from "@/services/configuracion";
import { traducirCampos, traducirTexto } from "@/services/traduccion";
import { listarDestacadosInicio } from "@/services/destacados";
import { listarProximosEventos, type EventoConRelaciones } from "@/services/eventos";
import { listarNoticiasRecientes, portadaDe } from "@/services/noticias";
import { listarPartnersActivos } from "@/services/partners";

const ENFASIS_HERO = /(marítimo-portuari[oa]|maritime and port)/i;

/** Deja en cursiva la palabra clave del título, en español o en inglés. */
function tituloHero(titulo: string) {
  return titulo.split(ENFASIS_HERO).map((parte, indice) =>
    ENFASIS_HERO.test(parte) ? <em key={indice}>{parte}</em> : parte,
  );
}

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/", t.tituloDocumento, t.descripcionSitio, true);
}

export default async function InicioPage({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const [eventos, partners, destacados, marca, contacto, noticias] = await Promise.all([
    listarProximosEventos(),
    listarPartnersActivos(),
    listarDestacadosInicio(),
    obtenerMarca(),
    obtenerContacto(),
    listarNoticiasRecientes(3),
  ]);

  const [titulo, descripcion, noticiasVista, eventosVista, slides] = await Promise.all([
    traducirTexto(idioma, marca.heroTitulo ?? TITULO_HERO_OFICIAL),
    traducirTexto(idioma, marca.heroSubtitulo ?? SUBTITULO_HERO_OFICIAL),
    Promise.all(noticias.map(async (noticia) => ({ ...noticia, titulo: await traducirTexto(idioma, noticia.titulo) }))),
    Promise.all(eventos.map((evento) => traducirCampos(evento, idioma, ["titulo", "descripcion"]))),
    Promise.all(
      destacados.map(async (slide) => ({
        ...slide,
        titulo: await traducirTexto(idioma, slide.titulo),
        cta: await traducirTexto(idioma, slide.cta),
        href: localizarHref(idioma, slide.href),
      })),
    ),
  ]);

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
          name: t.heroPortal,
          description: t.descripcionSitio,
          url: `${SITIO.url}${ruta(idioma, "/") === "/" ? "" : ruta(idioma, "/")}`,
          inLanguage: idioma === "en" ? "en" : "es-PE",
          isPartOf: { "@type": "WebSite", name: SITIO.nombre, url: SITIO.url },
        }}
      />
      <section className="hero" data-anim="">
        <AnimacionHero />
        <style>{`
          /* Oculto hasta que GSAP arranca la entrada (AnimacionHero). Si el JS no
             corre, a los 3 s se muestra igual. */
          .hero[data-anim] .hero-texto > *,
          .hero[data-anim] .hero-circulo,
          .hero[data-anim] .hero-puerto {
            opacity: 0;
            visibility: hidden;
            animation: hero-respaldo 0s 3s forwards;
          }
          @keyframes hero-respaldo {
            to { opacity: 1; visibility: visible; }
          }
          .hero {
            position: relative;
            display: flex;
            align-items: center;
            width: 100%;
            min-width: 0;
            overflow: hidden;
            min-height: 26rem;
            padding: 2.5rem 0 3rem;
            background: linear-gradient(155deg, #252875 0%, #1a1c56 52%, #0d0e2d 100%);
          }
          .hero-fila {
            position: relative;
            z-index: 1;
            display: flex;
            align-items: center;
            gap: 2.25rem;
            width: min(72rem, 100%);
            margin: 0 auto;
            padding: 0 1rem;
          }
          .hero-fotos {
            display: flex;
            align-items: center;
            flex: none;
          }
          .hero-circulo,
          .hero-puerto {
            position: relative;
            flex: none;
            aspect-ratio: 1;
            border-radius: 50%;
            overflow: hidden;
          }
          .hero-circulo { width: clamp(14rem, 22vw, 17.5rem); }
          .hero-puerto {
            z-index: 1;
            width: clamp(8rem, 13vw, 10.25rem);
            margin-left: -2.35rem;
            box-shadow: 0 0 0 0.22rem #1a1c56;
          }
          .hero-texto {
            position: relative;
            flex: 1 1 auto;
            min-width: 0;
            max-width: 36rem;
            margin: 0;
            padding: 0;
          }
          @media (max-width: 1000px) {
            .hero {
              min-height: 0;
              padding: 1.35rem 0 1.5rem;
            }
            .hero-fotos { display: none; }
            .hero-texto > p { margin-top: 0.65rem; }
            .hero .hero-acciones { margin-top: 0.9rem; gap: 0.65rem; }
          }
          .hero-enlace {
            color: var(--color-claro);
            font-family: var(--font-roboto), sans-serif;
            font-size: 14px;
            font-weight: 500;
            line-height: 1.25;
            text-decoration: none;
          }
          .hero-enlace:hover { text-decoration: underline; }
          .hero-enlace:focus-visible {
            outline: 2px solid var(--color-claro);
            outline-offset: 3px;
          }
          .hero h1 {
            max-width: 36rem;
            font-family: var(--font-montserrat), sans-serif;
            font-weight: 700;
            font-size: clamp(1.75rem, 1.35rem + 1vw, 2.5rem);
            line-height: 1.2;
            letter-spacing: -0.02em;
            color: var(--color-claro);
          }
          .hero h1 em {
            font-family: var(--font-source-serif), "Source Serif 4", serif;
            font-style: italic;
            font-weight: 600;
            font-size: 1em;
            letter-spacing: 0;
          }
          .hero-texto > p {
            font-family: var(--font-roboto), sans-serif;
            font-weight: 400;
            font-size: 0.875rem;
            line-height: 1.45;
            max-width: 46ch;
          }
          @media (min-width: 640px) {
            .hero-enlace { font-size: 15px; }
          }
          .hero-cta {
            display: inline-flex;
            align-items: center;
            gap: 0.75rem;
            color: var(--color-claro);
            font-family: var(--font-montserrat), sans-serif;
            font-size: 0.875rem;
            font-weight: 500;
            line-height: 1.25;
            text-decoration: none;
          }
          .hero-cta-icono {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 2.25rem;
            height: 2.25rem;
            border-radius: 50%;
            background: var(--color-claro);
            color: var(--color-marino);
            flex: none;
            transition: transform 0.28s ease, background-color 0.28s ease, color 0.28s ease;
          }
          .hero-cta-icono svg {
            width: 1.05rem;
            height: 1.05rem;
            transition: transform 0.28s ease;
          }
          .hero-cta:hover .hero-cta-icono,
          .hero-cta:focus-visible .hero-cta-icono {
            transform: translateX(0.4rem);
            background: var(--color-magenta);
            color: var(--color-claro);
          }
          .hero-cta:hover .hero-cta-icono svg,
          .hero-cta:focus-visible .hero-cta-icono svg {
            transform: translateX(3px);
          }
          .hero-cta:focus-visible {
            outline: 2px solid var(--color-claro);
            outline-offset: 3px;
            border-radius: 999px;
          }
        `}</style>
        <div className="hero-fila">
        <div className="hero-texto">
          <h1 className="text-pretty">
            {tituloHero(titulo)}
          </h1>
          <p className="mt-4 text-claro/85 sm:mt-5">
            {descripcion}
          </p>
          <div className="hero-acciones mt-6 flex flex-col items-start gap-4 sm:mt-8">
            <Link href={ruta(idioma, "/talks")} className="hero-cta">
              <span>{t.verUltimosTalks}</span>
              <span className="hero-cta-icono" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
            <a href="https://tecportglobal.com/" target="_blank" rel="noopener" className="hero-enlace">
              {t.soluciones}
            </a>
          </div>
        </div>
        <div className="hero-fotos" aria-hidden>
          <div className="hero-circulo">
            <Image
              src={marca.heroPrincipalUrl ?? HERO_PRINCIPAL_OFICIAL}
              alt=""
              fill
              priority
              sizes="640px"
              quality={85}
              className="object-cover"
              style={{ objectPosition: "50% 36%" }}
              unoptimized={(marca.heroPrincipalUrl ?? HERO_PRINCIPAL_OFICIAL).startsWith("http")}
            />
          </div>
          <div className="hero-puerto">
            <Image
              src={marca.heroUrl}
              alt=""
              fill
              sizes="320px"
              quality={85}
              className="object-cover"
              style={{ objectPosition: "72% 42%" }}
              unoptimized={marca.heroUrl.startsWith("http")}
            />
          </div>
        </div>
        </div>
      </section>

      {logos.length > 0 && <FilaAliados logos={logos} idioma={idioma} />}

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
            .inicio-columna { display: contents; }
            .inicio-bloque-noticias { order: 1; }
            .inicio-bloque-eventos { order: 2; }
            .inicio-bloque-destacados { order: 3; }
            @media (min-width: 1024px) {
              .inicio-marco-grid {
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(18rem, 20rem);
                gap: 2rem;
                align-items: start;
              }
              .inicio-columna {
                display: flex;
                flex-direction: column;
                gap: 2.25rem;
                min-width: 0;
              }
              .inicio-bloque-noticias,
              .inicio-bloque-eventos,
              .inicio-bloque-destacados { order: 0; }
            }
            .inicio-cabeza {
              display: flex;
              align-items: baseline;
              justify-content: space-between;
              gap: 1rem;
              margin: 0;
              padding-bottom: 0.7rem;
              border-bottom: 1px solid var(--borde);
            }
            .inicio-cabeza h2,
            .inicio-bloque-destacados h2 {
              margin: 0;
              font-size: 1.375rem;
              font-weight: 500;
              line-height: 1.2;
            }
            .inicio-enlace {
              display: inline-flex;
              align-items: center;
              font-size: 0.875rem;
              font-weight: 500;
              line-height: 1.25;
              color: var(--texto);
              text-decoration: none;
            }
            .inicio-enlace:hover { text-decoration: underline; }
            .inicio-bloque-destacados h2 {
              padding-bottom: 0.7rem;
              border-bottom: 1px solid var(--borde);
            }
            .inicio-noticias {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              align-items: start;
              gap: 1.25rem;
              margin: 1.15rem 0 0;
              padding: 0;
              list-style: none;
            }
            /* Siempre en una fila de 3 (las 3 noticias más recientes); en celular, una debajo de otra. */
            .inicio-noticias li { min-width: 0; }
            @media (max-width: 639px) {
              .inicio-noticias { grid-template-columns: minmax(0, 1fr); }
            }
            .inicio-noticias,
            .inicio-noticias h3 {
              font-family: var(--font-inter), Inter, sans-serif;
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
            .inicio-noticias a:hover h3 { color: var(--texto); }
          `}</style>
          <div className="inicio-marco-grid">
          <div className="inicio-columna">
          <div className="inicio-bloque-noticias">
          {noticiasVista.length > 0 ? (
          <>
          <div className="inicio-cabeza">
            <h2 id="inicio-noticias-titulo" className="text-titulo">
              {t.noticias}
            </h2>
            <Link href={ruta(idioma, "/noticias")} className="inicio-enlace">
              {t.verTodas}
            </Link>
          </div>
          <ul className="inicio-noticias">
            {noticiasVista.map((noticia) => {
              const portada = portadaDe(noticia.imagenes);
              return (
                <li key={noticia.id}>
                  <Link href={ruta(idioma, `/noticias/${noticia.slug}`)}>
                    {portada ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={portada} alt="" />
                    ) : null}
                    <time dateTime={noticia.fechaPublicacion.toISOString()}>
                      {formatearFecha(noticia.fechaPublicacion, idioma)}
                    </time>
                    <h3>{noticia.titulo}</h3>
                  </Link>
                </li>
              );
            })}
          </ul>
          </>
          ) : (
          <h2 id="inicio-noticias-titulo" className="sr-only">{t.proximosEventos}</h2>
          )}
          </div>
          <div className="inicio-bloque-destacados">
            <DestacadosCarrusel slides={slides} idioma={idioma} />
          </div>
          </div>
          <div className="inicio-bloque-eventos">
            <div className="inicio-cabeza">
              <h2 className="text-titulo">{t.proximosEventos}</h2>
            </div>
            {eventosVista.length > 0 ? (
              <div className="mt-4 space-y-4">
                {eventosVista.map((evento) => (
                  <EventoAgenda key={evento.id} evento={evento} idioma={idioma} />
                ))}
              </div>
            ) : (
              <p className="mt-4 text-texto/70">{t.prontoEvento}</p>
            )}
            <Link href={ruta(idioma, "/eventos")} className="inicio-enlace mt-6">
              {t.todosLosEventos}
            </Link>
          </div>
          </div>
        </section>

      <BandaCierre evento={eventosVista[0]} whatsappUrl={contacto.whatsappUrl} idioma={idioma} />
    </>
  );
}

function logoLocal(nombre: string): string | null {
  if (nombre === "TECPORT") return "/partners/tecport.webp";
  if (nombre === "COEX PUCP") return "/partners/coex-pucp.webp";
  if (nombre === "Sarmiento Academia") return "/partners/sarmiento.webp";
  return null;
}

type LogoAliado = {
  id: string;
  nombre: string;
  web: string | null;
  slug: string | null;
  estado: string;
  src: string;
};

function FilaAliados({ logos, idioma }: { logos: LogoAliado[]; idioma: Idioma }) {
  const t = ui(idioma);
  return (
    <section className="fila-aliados">
      <style>{`
        .fila-aliados {
          max-width: 100%;
          padding: 2.75rem 1rem 1.35rem;
          overflow: hidden;
          background: var(--superficie);
        }
        .fila-aliados-cuerpo {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.85rem;
          width: 100%;
          min-width: 0;
          max-width: 72rem;
          margin: 0 auto;
        }
        .fila-aliados h2 {
          margin: 0;
          flex: 0 0 auto;
          font-size: 1rem;
          font-weight: 500;
          line-height: 1.25;
          color: var(--titulo);
        }
        .fila-aliados ul {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: center;
          gap: 0.85rem;
          width: 100%;
          min-width: 0;
          max-width: 100%;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .fila-aliados li {
          flex: 1 1 0;
          min-width: 0;
          max-width: 13rem;
        }
        .fila-aliados a,
        .fila-aliados .logo-aliado {
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
        }
        .fila-aliados img {
          display: block;
          width: 100%;
          max-width: 100%;
          height: 2.75rem;
          object-fit: contain;
          transform-origin: center;
          transition: transform 0.28s ease;
        }
        .fila-aliados li:hover img { transform: scale(1.18); }
        .fila-aliados a:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 4px;
        }
        @media (min-width: 640px) {
          .fila-aliados { padding: 3.25rem 1.5rem 1.6rem; }
          .fila-aliados-cuerpo {
            flex-direction: row;
            justify-content: center;
            gap: 2.25rem;
          }
          .fila-aliados h2 { font-size: 1.0625rem; }
          .fila-aliados ul { flex: 1 1 auto; width: auto; min-width: 0; gap: 2.5rem; }
          .fila-aliados img { height: 4.25rem; }
        }
      `}</style>
      <div className="fila-aliados-cuerpo">
        <h2>{t.nuestrosAliados}</h2>
        <ul>
          {logos.map((partner) => (
            <li key={partner.id}>
              <PiezaLogo partner={partner} idioma={idioma} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PiezaLogo({ partner, idioma }: { partner: LogoAliado; idioma: Idioma }) {
  const logo = <img src={partner.src} alt={partner.nombre} width={176} height={56} />;
  const ficha = partner.estado === "PUBLICADO" && partner.slug ? ruta(idioma, `/aliados/${partner.slug}`) : null;
  if (ficha) return <Link href={ficha}>{logo}</Link>;
  if (partner.web) {
    return (
      <a href={partner.web} target="_blank" rel="noopener">
        {logo}
      </a>
    );
  }
  return <span className="logo-aliado">{logo}</span>;
}

function BandaCierre({
  evento,
  whatsappUrl,
  idioma,
}: {
  evento: EventoConRelaciones | undefined;
  whatsappUrl: string;
  idioma: Idioma;
}) {
  const t = ui(idioma);
  if (!evento) {
    return (
      <section className="border-t border-borde bg-suave">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-titulo">{t.unete}</p>
          <a href={whatsappUrl} target="_blank" rel="noopener" className="boton shrink-0">
            {t.unirmeWhatsapp}
          </a>
        </div>
      </section>
    );
  }

  const fecha = partesFecha(evento.fecha, idioma);

  return (
    <section className="border-t border-borde bg-suave">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0">
          <span className="text-sm text-texto/70">
            {fecha.dia} {idioma === "en" ? fecha.mes : fecha.mes.toLocaleLowerCase("es-PE")}
          </span>
          <span className="mt-1 block font-medium leading-snug text-titulo">{evento.titulo}</span>
        </p>
        {evento.linkInscripcion ? (
          <a href={evento.linkInscripcion} target="_blank" rel="noopener" className="boton shrink-0">
            {t.inscribirme}
          </a>
        ) : (
          <Link href={ruta(idioma, "/eventos")} className="boton shrink-0">
            {t.verEventos}
          </Link>
        )}
      </div>
    </section>
  );
}

function EventoAgenda({ evento, idioma }: { evento: EventoConRelaciones; idioma: Idioma }) {
  const t = ui(idioma);
  const fecha = partesFecha(evento.fecha, idioma);

  return (
    <article className="rounded-[10px] border border-borde p-5">
      <p className="text-titulo">
        <span className="block text-4xl font-light leading-none">{fecha.dia.padStart(2, "0")}</span>
        <span className="mt-1 block text-[0.68rem] font-semibold tracking-[0.14em] text-texto/60 uppercase">{fecha.mes}</span>
      </p>
      <p className="mt-3 text-sm text-texto/70">{evento.modalidad === "PRESENCIAL" ? t.presencial : t.virtual}</p>
      <h3 className="mt-1 font-medium leading-snug text-titulo">{evento.titulo}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-texto/80">{evento.descripcion}</p>
      {evento.linkInscripcion ? (
        <a href={evento.linkInscripcion} target="_blank" rel="noopener" className="boton mt-5">
          {t.inscribirme}
        </a>
      ) : (
        <Link href={ruta(idioma, "/eventos")} className="inicio-enlace mt-5">
          {t.verEventos}
        </Link>
      )}
    </article>
  );
}
