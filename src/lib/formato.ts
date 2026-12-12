// Utilidades de formato (sin dependencias de servidor: usables en cliente y servidor).

import type { Serie, NivelPartner, Modalidad, TipoDestacado } from "@/generated/prisma/enums";
import type { Idioma } from "@/lib/idioma";

const ZONA = "America/Lima";

function localeDe(idioma: Idioma = "es") {
  return idioma === "en" ? "en-US" : "es-PE";
}

export function formatearFecha(fecha: Date, idioma: Idioma = "es"): string {
  return new Intl.DateTimeFormat(localeDe(idioma), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ZONA,
  }).format(fecha);
}

/** "30 nov 2026, 5:17 p. m." en Lima. */
export function formatearFechaHora(fecha: Date): string {
  return new Intl.DateTimeFormat("es-PE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: ZONA,
  }).format(fecha);
}

/** Partes de la fecha para tarjetas de evento: { dia: "29", mes: "nov" } */
export function partesFecha(fecha: Date, idioma: Idioma = "es"): { dia: string; mes: string; diaSemana: string } {
  const loc = localeDe(idioma);
  const f = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(loc, { ...o, timeZone: ZONA }).format(fecha);
  return {
    dia: f({ day: "numeric" }),
    mes: f({ month: "short" }).replace(".", ""),
    diaSemana: f({ weekday: "long" }),
  };
}

/** 67 → "1 h 07 min" */
export function formatearDuracion(minutos: number, idioma: Idioma = "es"): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  const hora = idioma === "en" ? "hr" : "h";
  if (h === 0) return `${m} min`;
  return `${h} ${hora} ${String(m).padStart(2, "0")} min`;
}

/** 67 → "PT1H7M" (formato ISO 8601 para JSON-LD) */
export function duracionISO(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `PT${h ? `${h}H` : ""}${m}M`;
}

export function miniaturaYoutube(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

export const ETIQUETA_SERIE: Record<Serie, string> = {
  TALKS: "Talks",
  NEXT_GENERATION: "Next Generation",
  EDICION_ESPECIAL: "Edición Especial",
};

export function etiquetaSerie(serie: Serie, idioma: Idioma = "es"): string {
  if (idioma === "en" && serie === "EDICION_ESPECIAL") return "Special Edition";
  return ETIQUETA_SERIE[serie];
}

/** ("TALKS", 25) → "Talks, 25.ª edición"; sin edición → "Talks" */
export function etiquetaSerieEdicion(serie: Serie, edicion: number | null, idioma: Idioma = "es"): string {
  const nombre = etiquetaSerie(serie, idioma);
  if (!edicion) return nombre;
  if (idioma === "en") {
    const resto = edicion % 100;
    const sufijo =
      resto >= 11 && resto <= 13
        ? "th"
        : edicion % 10 === 1
          ? "st"
          : edicion % 10 === 2
            ? "nd"
            : edicion % 10 === 3
              ? "rd"
              : "th";
    return `${nombre}, ${edicion}${sufijo} edition`;
  }
  return `${nombre}, ${edicion}.ª edición`;
}

/** Fecha en Lima como "AAAA-MM-DD" (para JSON-LD cuando la hora no está confirmada). */
export function fechaISOLima(fecha: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(fecha);
}

/** "AAAA-MM-DD" a mediodía en Lima. Null si el día no existe. */
export function fechaMediodiaLima(valor: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const fecha = new Date(`${valor}T12:00:00-05:00`);
  if (Number.isNaN(fecha.getTime())) return null;
  if (fechaISOLima(fecha) !== valor) return null;
  return fecha;
}

export const ETIQUETA_NIVEL: Record<NivelPartner, string> = {
  PARTNER_FUNDADOR: "Sponsor",
  PARTNER: "Partner",
  ALIADO: "Aliado",
};

export const ETIQUETA_MODALIDAD: Record<Modalidad, string> = {
  PRESENCIAL: "Presencial",
  VIRTUAL: "Virtual",
};

export const ETIQUETA_TIPO_DESTACADO: Record<TipoDestacado, string> = {
  TALK: "Talk",
  EVENTO: "Evento",
  ALIADO: "Aliado",
  ENLACE: "Enlace libre",
};
