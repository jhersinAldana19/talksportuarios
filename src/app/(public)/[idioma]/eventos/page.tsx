import type { Metadata } from "next";
import { EventoDestacado, LineaEvento } from "@/components/EventoCard";
import { JsonLd } from "@/components/JsonLd";
import { ui } from "@/i18n/interfaz";
import { fechaISOLima } from "@/lib/formato";
import { idiomaDe, type ParamsIdioma } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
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
  const publicados = await listarProximosEventos();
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
    <div className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      {datosEstructurados.length > 0 && <JsonLd datos={datosEstructurados} />}

      <header className="mb-8">
        <h1 className="text-2xl font-light text-titulo sm:text-3xl">{t.proximosEventos}</h1>
        <p className="mt-3 max-w-prose text-texto/80">{t.eventosBajada}</p>
      </header>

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
  );
}
