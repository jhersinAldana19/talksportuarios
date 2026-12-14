export type MarcaSitio = {
  colorPrimario: string;
  colorSecundario: string;
  colorTerciario: string;
  /** Logo positivo (fondo claro). Null = oficial. */
  logoUrl: string | null;
  /** Logo de contraste (barra, pie, modo oscuro). Null = oficial. */
  logoContrasteUrl: string | null;
  /** Círculo grande del inicio. Null = foto oficial. */
  heroPrincipalUrl: string | null;
  /** Círculo del puerto, junto al principal. */
  heroUrl: string;
  /** Foto del hero de /formacion. Null = HERO_FORMACION_OFICIAL. */
  heroFormacionUrl: string | null;
  /** Foto del hero de /eventos. Null = HERO_EVENTOS_OFICIAL. */
  heroEventosUrl: string | null;
  /** Foto del hero de /aliados. Null = HERO_ALIADOS_OFICIAL. */
  heroAliadosUrl: string | null;
  /** Foto del hero de /voces. Null = HERO_VOCES_OFICIAL. */
  heroVocesUrl: string | null;
  /** Título grande (h1) del inicio. Null = TITULO_HERO_OFICIAL. */
  heroTitulo: string | null;
  /** Frase bajo el título del inicio. Null = SUBTITULO_HERO_OFICIAL. */
  heroSubtitulo: string | null;
  /** Texto centrado sobre el hero de /noticias. Null = TITULO_HERO_NOTICIAS. */
  heroNoticiasTitulo: string | null;
};

export const TITULO_HERO_OFICIAL = "Charlas para la comunidad marítimo-portuaria del Callao";
export const MAX_TITULO_HERO = 120;
export const TITULO_HERO_NOTICIAS = "Noticias";
export const MAX_TITULO_HERO_NOTICIAS = 40;
export const SUBTITULO_HERO_OFICIAL = "Espacios para aprender, compartir y conectar";
export const MAX_SUBTITULO_HERO = 200;
/** Foto del círculo grande cuando el panel no ha subido otra. */
export const HERO_PRINCIPAL_OFICIAL = "/hero-videollamada.webp";
/** Foto del banner de /formacion cuando el panel no ha subido otra. */
export const HERO_FORMACION_OFICIAL = "/formacion-talks.webp";
/** Foto del banner de /eventos cuando el panel no ha subido otra. */
export const HERO_EVENTOS_OFICIAL = "/hero-eventos.webp";
/** Foto del banner de /aliados cuando el panel no ha subido otra. */
export const HERO_ALIADOS_OFICIAL = "/hero-aliados.webp";
/** Foto del banner de /voces cuando el panel no ha subido otra. */
export const HERO_VOCES_OFICIAL = "/hero-voces.webp";

/** Imágenes de la marca que se suben desde el panel. */
export type CampoImagenMarca =
  | "heroPrincipalUrl"
  | "heroUrl"
  | "heroFormacionUrl"
  | "heroEventosUrl"
  | "heroAliadosUrl"
  | "heroVocesUrl"
  | "logoUrl"
  | "logoContrasteUrl";

export const CAMPOS_IMAGEN_MARCA: CampoImagenMarca[] = [
  "heroPrincipalUrl",
  "heroUrl",
  "heroFormacionUrl",
  "heroEventosUrl",
  "heroAliadosUrl",
  "heroVocesUrl",
  "logoUrl",
  "logoContrasteUrl",
];

/** Archivos oficiales que se ven cuando el campo está en su valor original. */
export const ARCHIVO_OFICIAL: Record<CampoImagenMarca, string> = {
  heroPrincipalUrl: HERO_PRINCIPAL_OFICIAL,
  heroUrl: "/hero-puerto-2880.webp",
  heroFormacionUrl: HERO_FORMACION_OFICIAL,
  heroEventosUrl: HERO_EVENTOS_OFICIAL,
  heroAliadosUrl: HERO_ALIADOS_OFICIAL,
  heroVocesUrl: HERO_VOCES_OFICIAL,
  logoUrl: "/marca/logo-positivo.png",
  logoContrasteUrl: "/marca/logo-contraste.png",
};

/**
 * Identidad 2026. El logo usa Blue 500 y Magenta 500 de la paleta.
 * Azul: 50 #F1F1F8 · 100 #DDDDF0 · 500 #252875 · 600 #202367 · 700 #1A1C56 · 1000 #08091D
 * Magenta: 500 #DB165A · 600 #C0124E
 * Gris texto: #1A1A1A
 */
export const MARCA_OFICIAL: MarcaSitio = {
  colorPrimario: "#252875",
  colorSecundario: "#DB165A",
  colorTerciario: "#FFFFFF",
  logoUrl: null,
  logoContrasteUrl: null,
  heroPrincipalUrl: null,
  heroUrl: "/hero-puerto-2880.webp",
  heroFormacionUrl: null,
  heroEventosUrl: null,
  heroAliadosUrl: null,
  heroVocesUrl: null,
  heroTitulo: null,
  heroSubtitulo: null,
  heroNoticiasTitulo: null,
};

export type RespaldoMarca = MarcaSitio;

/** Oscurece un hex ~18 % para hover (marino-oscuro / magenta-oscuro). */
export function oscurecerHex(hex: string, factor = 0.82): string {
  const limpio = hex.replace("#", "");
  if (limpio.length !== 6) return hex;
  const n = (i: number) => Math.max(0, Math.min(255, Math.round(parseInt(limpio.slice(i, i + 2), 16) * factor)));
  const h = (v: number) => v.toString(16).padStart(2, "0");
  return `#${h(n(0))}${h(n(2))}${h(n(4))}`;
}

export function esHexColor(valor: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(valor.trim());
}

/** Variables CSS de marca para inyectar en <html>. */
export function variablesCssMarca(marca: MarcaSitio): Record<string, string> {
  const primario = marca.colorPrimario;
  const secundario = marca.colorSecundario;
  const terciario = marca.colorTerciario;
  return {
    "--brand-primario": primario,
    "--brand-secundario": secundario,
    "--brand-terciario": terciario,
    "--brand-primario-oscuro": oscurecerHex(primario, 0.72),
    "--brand-secundario-oscuro": oscurecerHex(secundario, 0.85),
  };
}
