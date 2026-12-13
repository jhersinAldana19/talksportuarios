import type { Metadata } from "next";
import { EventoDestacado, LineaEvento } from "@/components/EventoCard";
import { HeroPagina } from "@/components/HeroPagina";
import { JsonLd } from "@/components/JsonLd";
import { ui } from "@/i18n/interfaz";
import { fechaISOLima } from "@/lib/formato";
import { idiomaDe, type ParamsIdioma } from "@/lib/idioma";
import { HERO_EVENTOS_OFICIAL } from "@/lib/marca";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import { obtenerMarca } from "@/services/configuracion";
import { listarProximosEventos } from "@/services/eventos";
import { traducirCampos, traducirTexto } from "@/services/traduccion";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/eventos", t.eventos, t.descripcionEventos);
}

export default async function EventosPage({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const [publicados, marca] = await Promise.all([listarProximosEventos(), obtenerMarca()]);
  const eventos = await Promise.all(
    publicados.map(async (evento) => {
      const traducido = await traducirCampos(evento, idioma, ["titulo", "descripcion"]);
      return {
        ...traducido,
        lugar: traducido.lugar ? await traducirTexto(idioma, traducido.lugar) : traducido.lugar,
      };
    }),
  );

  const datosEstructurados = eventos.map((e) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.titulo,
    description: e.descripcion,
    startDate: fechaISOLima(e.fecha), // solo fecha: la hora aún no está confirmada
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode:
      e.modalidad === "PRESENCIAL"
        ? "https://schema.org/OfflineEventAttendanceMode"
        : "https://schema.org/OnlineEventAttendanceMode",
    ...(e.lugar && { location: { "@type": "Place", name: e.lugar } }),
    organizer: [
      { "@type": "Organization", name: SITIO.nombre, url: SITIO.url },
      ...(e.aliado ? [{ "@type": "Organization", name: e.aliado.nombre }] : []),
    ],
    ...(e.ponentes.length > 0 && {
      performer: e.ponentes.map((p) => ({ "@type": "Person", name: p.nombre })),
    }),
  }));

  return (
    <>
      <HeroPagina
        titulo={t.eventos}
        imagen={marca.heroEventosUrl ?? HERO_EVENTOS_OFICIAL}
        posicion="50% 58%"
      />
      <div className="eventos-pagina">
        <style>{`
          .eventos-pagina {
            width: min(72rem, 100%);
            margin: 0 auto;
            padding: 1.75rem 1rem 3.5rem;
          }
          .eventos-bajada {
            margin: 0;
            max-width: 36rem;
            font-size: 0.875rem;
            line-height: 1.5;
            color: var(--texto);
          }
          .eventos-pagina h2 {
            margin: 0;
            font-size: 1.125rem;
            font-weight: 500;
            line-height: 1.3;
            color: var(--titulo);
          }
          .eventos-cuerpo { margin-top: 2.25rem; }
          .eventos-cuerpo article p,
          .eventos-cuerpo li span { font-size: 0.875rem; line-height: 1.5; }
          .eventos-cuerpo article > p:first-child span:first-child { font-size: 1.75rem; }
          .eventos-cuerpo li span span:first-child { font-size: 1rem; }
        `}</style>
        {datosEstructurados.length > 0 && <JsonLd datos={datosEstructurados} />}

        <p className="eventos-bajada">{t.eventosBajada}</p>

        <div className="eventos-cuerpo">
          {eventos.length > 0 ? (
            <div>
              <EventoDestacado evento={eventos[0]} idioma={idioma} />
              {eventos.length > 1 && (
                <ul className="mt-8 border-t border-borde">
                  {eventos.slice(1).map((evento) => (
                    <li key={evento.id} className="border-b border-borde">
                      <LineaEvento evento={evento} idioma={idioma} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <p className="text-texto/75">{t.eventosVacio}</p>
          )}
        </div>
      </div>
    </>
  );
}
