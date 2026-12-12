import { ui } from "@/i18n/interfaz";
import { partesFecha } from "@/lib/formato";
import type { Idioma } from "@/lib/idioma";
import type { EventoConRelaciones } from "@/services/eventos";

const ZONA = "America/Lima";

export function EventoDestacado({ evento, idioma }: { evento: EventoConRelaciones; idioma: Idioma }) {
  const t = ui(idioma);
  const { dia } = partesFecha(evento.fecha, idioma);
  const mes = new Intl.DateTimeFormat(idioma === "en" ? "en-US" : "es-PE", { month: "long", timeZone: ZONA })
    .format(evento.fecha)
    .toLocaleLowerCase(idioma === "en" ? "en-US" : "es-PE");
  const modalidad = evento.modalidad === "PRESENCIAL" ? t.presencial : t.virtual;
  const lugar = [evento.lugar, modalidad].filter(Boolean).join(", ");

  return (
    <article className="flex items-start gap-4 sm:gap-6">
      <p className="shrink-0 text-titulo">
        <span className="block text-3xl font-light leading-none">{dia}</span>
        <span className="mt-1 block text-sm">{mes}</span>
      </p>
      <div className="min-w-0">
        <h2 className="text-2xl font-light leading-snug text-titulo sm:text-3xl">{evento.titulo}</h2>
        {lugar && <p className="mt-3 text-sm text-texto/75">{lugar}</p>}
        {evento.cupoLimitado && <p className="mt-1 text-sm text-texto/75">{t.cupoLimitado}</p>}
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-texto/85">{evento.descripcion}</p>
        {evento.linkInscripcion && (
          <a href={evento.linkInscripcion} target="_blank" rel="noopener" className="boton mt-6">
            {t.inscribirme}
          </a>
        )}
      </div>
    </article>
  );
}

export function LineaEvento({ evento, idioma }: { evento: EventoConRelaciones; idioma: Idioma }) {
  const { dia, mes } = partesFecha(evento.fecha, idioma);
  const detalle = [evento.aliado?.nombre, ...evento.ponentes.map((ponente) => ponente.nombre)]
    .filter((parte) => parte)
    .join(", ");
  const cuerpo = (
    <>
      <span className="shrink-0 text-titulo">
        <span className="block text-lg font-medium leading-none">{dia}</span>
        <span className="mt-1 block text-sm">{idioma === "en" ? mes : mes.toLocaleLowerCase("es-PE")}</span>
      </span>
      <span className="min-w-0">
        <span className="block font-medium leading-snug text-titulo group-hover:text-magenta">{evento.titulo}</span>
        {detalle && <span className="mt-1 block text-sm text-texto/70">{detalle}</span>}
      </span>
    </>
  );
  const clase =
    "group flex items-baseline gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-magenta";

  if (!evento.linkInscripcion) {
    return <article className={clase}>{cuerpo}</article>;
  }

  return (
    <a href={evento.linkInscripcion} target="_blank" rel="noopener" className={clase}>
      {cuerpo}
    </a>
  );
}
