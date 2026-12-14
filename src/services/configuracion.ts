import { cacheLife, cacheTag, updateTag } from "next/cache";
import {
  esHexColor,
  MARCA_OFICIAL,
  MAX_SUBTITULO_HERO,
  MAX_TITULO_HERO,
  MAX_TITULO_HERO_NOTICIAS,
  SUBTITULO_HERO_OFICIAL,
  TITULO_HERO_NOTICIAS,
  TITULO_HERO_OFICIAL,
  type CampoImagenMarca,
  type MarcaSitio,
  type RespaldoMarca,
} from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { CONTACTO_OFICIAL, type ContactoSitio } from "@/lib/sitio";
import { borrarImagenes, guardarImagenSubida, idImagenDeUrl } from "@/services/imagenes";

export type EntradaColores = {
  colorPrimario: string;
  colorSecundario: string;
  colorTerciario: string;
};

type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };

/** Hex de la marca anterior a la identidad 2026. Si la BD sigue con estos, se lee la paleta nueva. */
const MARCA_ANTERIOR = { colorPrimario: "#111966", colorSecundario: "#e60d55" };

function aMarca(fila: {
  colorPrimario: string;
  colorSecundario: string;
  colorTerciario: string;
  logoUrl: string | null;
  logoContrasteUrl?: string | null;
  heroPrincipalUrl?: string | null;
  heroUrl: string;
  heroFormacionUrl?: string | null;
  heroEventosUrl?: string | null;
  heroAliadosUrl?: string | null;
  heroVocesUrl?: string | null;
  heroTitulo?: string | null;
  heroSubtitulo?: string | null;
  heroNoticiasTitulo?: string | null;
}): MarcaSitio {
  const marca: MarcaSitio = {
    colorPrimario: fila.colorPrimario,
    colorSecundario: fila.colorSecundario,
    colorTerciario: fila.colorTerciario,
    logoUrl: fila.logoUrl,
    logoContrasteUrl: fila.logoContrasteUrl ?? null,
    heroPrincipalUrl: fila.heroPrincipalUrl ?? null,
    heroUrl: fila.heroUrl,
    heroFormacionUrl: fila.heroFormacionUrl ?? null,
    heroEventosUrl: fila.heroEventosUrl ?? null,
    heroAliadosUrl: fila.heroAliadosUrl ?? null,
    heroVocesUrl: fila.heroVocesUrl ?? null,
    heroTitulo: fila.heroTitulo ?? null,
    heroSubtitulo: fila.heroSubtitulo ?? null,
    heroNoticiasTitulo: fila.heroNoticiasTitulo ?? null,
  };
  const esAnterior =
    marca.colorPrimario.toLowerCase() === MARCA_ANTERIOR.colorPrimario &&
    marca.colorSecundario.toLowerCase() === MARCA_ANTERIOR.colorSecundario;
  if (!esAnterior) return marca;
  return {
    ...marca,
    colorPrimario: MARCA_OFICIAL.colorPrimario,
    colorSecundario: MARCA_OFICIAL.colorSecundario,
    colorTerciario: MARCA_OFICIAL.colorTerciario,
  };
}

function leerRespaldo(json: string | null): RespaldoMarca | null {
  if (!json) return null;
  try {
    return aMarca(JSON.parse(json) as RespaldoMarca);
  } catch {
    return null;
  }
}

async function asegurarFila() {
  const existente = await prisma.configuracionSitio.findUnique({ where: { id: "sitio" } });
  if (existente) return existente;
  return prisma.configuracionSitio.create({ data: { id: "sitio", ...MARCA_OFICIAL } });
}

/** Marca pública (caché). Sin fila en BD → valores oficiales (sin escribir en la petición). */
export async function obtenerMarca(): Promise<MarcaSitio & { tieneRespaldo: boolean }> {
  "use cache";
  cacheLife("hours");
  cacheTag("configuracion");

  // Defensa: si el proceso de Next sigue con un PrismaClient viejo (sin este modelo),
  // no tumbar el sitio; se usan los colores/logo/hero oficiales.
  if (!prisma.configuracionSitio) return { ...MARCA_OFICIAL, tieneRespaldo: false };

  const fila = await prisma.configuracionSitio.findUnique({ where: { id: "sitio" } });
  if (!fila) return { ...MARCA_OFICIAL, tieneRespaldo: false };
  return { ...aMarca(fila), tieneRespaldo: Boolean(fila.respaldoJson) };
}

export async function obtenerMarcaAdmin(): Promise<MarcaSitio & { tieneRespaldo: boolean; updatedAt: Date }> {
  const fila = await asegurarFila();
  return { ...aMarca(fila), tieneRespaldo: Boolean(fila.respaldoJson), updatedAt: fila.updatedAt };
}

/**
 * Rutas del propio sitio (/…) o, por compatibilidad con lo guardado antes de la subida
 * de archivos, URLs https. Null en los logos = oficial.
 */
function rutaValida(url: string | null): boolean {
  if (url === null) return true;
  if (url.length > 500) return false;
  return (url.startsWith("/") && !url.startsWith("//")) || /^https:\/\//i.test(url);
}

function validar(marca: MarcaSitio): string | null {
  if (!esHexColor(marca.colorPrimario)) return "El color primario debe ser un hex #RRGGBB.";
  if (!esHexColor(marca.colorSecundario)) return "El color secundario debe ser un hex #RRGGBB.";
  if (!esHexColor(marca.colorTerciario)) return "El color terciario debe ser un hex #RRGGBB.";
  const imagenes = [
    marca.logoUrl,
    marca.logoContrasteUrl,
    marca.heroUrl,
    marca.heroPrincipalUrl,
    marca.heroFormacionUrl,
    marca.heroEventosUrl,
    marca.heroAliadosUrl,
    marca.heroVocesUrl,
  ];
  if (!imagenes.every(rutaValida)) {
    return "Imagen no válida.";
  }
  if (marca.heroTitulo !== null) {
    if (marca.heroTitulo.length < 5) return "El título es demasiado corto.";
    if (marca.heroTitulo.length > MAX_TITULO_HERO) {
      return `El título no puede pasar de ${MAX_TITULO_HERO} caracteres.`;
    }
  }
  if (marca.heroSubtitulo !== null && marca.heroSubtitulo.length > MAX_SUBTITULO_HERO) {
    return `La frase bajo el título no puede pasar de ${MAX_SUBTITULO_HERO} caracteres.`;
  }
  if (marca.heroNoticiasTitulo !== null) {
    if (marca.heroNoticiasTitulo.length < 2) return "El texto del hero de Noticias es demasiado corto.";
    if (marca.heroNoticiasTitulo.length > MAX_TITULO_HERO_NOTICIAS) {
      return `El texto del hero de Noticias no puede pasar de ${MAX_TITULO_HERO_NOTICIAS} caracteres.`;
    }
  }
  return null;
}

function idsImagenes(...marcas: (MarcaSitio | null)[]): Set<string> {
  const ids = new Set<string>();
  for (const marca of marcas) {
    if (!marca) continue;
    for (const url of [
      marca.logoUrl,
      marca.logoContrasteUrl,
      marca.heroUrl,
      marca.heroPrincipalUrl,
      marca.heroFormacionUrl,
      marca.heroEventosUrl,
      marca.heroAliadosUrl,
      marca.heroVocesUrl,
    ]) {
      const id = idImagenDeUrl(url);
      if (id) ids.add(id);
    }
  }
  return ids;
}

/**
 * Escribe la nueva marca y guarda la actual como respaldo (un paso para deshacer).
 * Las imágenes subidas que ya no usa ni la marca nueva ni el respaldo se borran de la BD.
 */
async function escribir(nueva: MarcaSitio): Promise<Resultado<{ id: string }>> {
  const error = validar(nueva);
  if (error) return { ok: false, error };

  const fila = await asegurarFila();
  const actual = aMarca(fila);
  const respaldoAnterior = leerRespaldo(fila.respaldoJson);

  await prisma.configuracionSitio.update({
    where: { id: "sitio" },
    data: { ...nueva, respaldoJson: JSON.stringify(actual) },
  });

  const enUso = idsImagenes(nueva, actual);
  await borrarImagenes([...idsImagenes(respaldoAnterior)].filter((id) => !enUso.has(id)));

  updateTag("configuracion");
  return { ok: true, datos: { id: "sitio" } };
}

export async function guardarColores(entrada: EntradaColores): Promise<Resultado<{ id: string }>> {
  const actual = aMarca(await asegurarFila());
  return escribir({
    ...actual,
    colorPrimario: entrada.colorPrimario.trim(),
    colorSecundario: entrada.colorSecundario.trim(),
    colorTerciario: entrada.colorTerciario.trim(),
  });
}

/** Vacío o igual al oficial = null (texto oficial). Espacios y saltos de línea, uno solo. */
function textoPropio(texto: string, oficial: string): string | null {
  const limpio = texto.replace(/\s+/g, " ").trim();
  return !limpio || limpio === oficial ? null : limpio;
}

/** Cambia el título grande (h1) y la frase de debajo en el inicio. */
export async function guardarTextosHero(entrada: {
  titulo: string;
  subtitulo: string;
}): Promise<Resultado<{ id: string }>> {
  const heroTitulo = textoPropio(entrada.titulo, TITULO_HERO_OFICIAL);
  const heroSubtitulo = textoPropio(entrada.subtitulo, SUBTITULO_HERO_OFICIAL);
  const actual = aMarca(await asegurarFila());
  if (heroTitulo === actual.heroTitulo && heroSubtitulo === actual.heroSubtitulo) {
    return { ok: false, error: "Los textos no cambiaron." };
  }
  return escribir({ ...actual, heroTitulo, heroSubtitulo });
}

/** Texto centrado sobre las fotos del hero de /noticias. Vacío o «Noticias» = el texto oficial. */
export async function guardarTituloHeroNoticias(titulo: string): Promise<Resultado<{ id: string }>> {
  const heroNoticiasTitulo = textoPropio(titulo, TITULO_HERO_NOTICIAS);
  const actual = aMarca(await asegurarFila());
  if (heroNoticiasTitulo === actual.heroNoticiasTitulo) {
    return { ok: false, error: "El texto no cambió." };
  }
  return escribir({ ...actual, heroNoticiasTitulo });
}

/** Sube una imagen (hero o logo) y la publica en el sitio. */
export async function cambiarImagenMarca(
  campo: CampoImagenMarca,
  archivo: File | null,
): Promise<Resultado<{ id: string }>> {
  const uso = campo === "heroUrl" ? "hero" : campo === "logoUrl" || campo === "logoContrasteUrl" ? "logo" : "ancha";
  const subida = await guardarImagenSubida(archivo, uso);
  if (!subida.ok) return subida;
  const actual = aMarca(await asegurarFila());
  const resultado = await escribir({ ...actual, [campo]: subida.url });
  if (!resultado.ok) await borrarImagenes([idImagenDeUrl(subida.url)!]);
  return resultado;
}

/** Vuelve una sola imagen (hero o un logo) a la oficial de Talks Portuarios. */
export async function restaurarImagenMarca(campo: CampoImagenMarca): Promise<Resultado<{ id: string }>> {
  const actual = aMarca(await asegurarFila());
  if (actual[campo] === MARCA_OFICIAL[campo]) return { ok: false, error: "Esa imagen ya es la original." };
  return escribir({ ...actual, [campo]: MARCA_OFICIAL[campo] });
}

/** Restaura la paleta y las imágenes oficiales de Talks Portuarios. */
export async function restaurarMarcaOficial(): Promise<Resultado<{ id: string }>> {
  return escribir({ ...MARCA_OFICIAL });
}

function urlHttps(valor: string, nombre: string): string | null {
  const limpio = valor.trim();
  if (!limpio) return `Falta el enlace de ${nombre}.`;
  if (limpio.length > 300) return `El enlace de ${nombre} es demasiado largo.`;
  let url: URL;
  try {
    url = new URL(limpio);
  } catch {
    return `El enlace de ${nombre} no es válido.`;
  }
  if (url.protocol !== "https:") return `El enlace de ${nombre} debe empezar por https.`;
  return null;
}

function aContacto(fila: Partial<ContactoSitio> | null): ContactoSitio {
  return {
    youtubeUrl: fila?.youtubeUrl?.trim() || CONTACTO_OFICIAL.youtubeUrl,
    linkedinUrl: fila?.linkedinUrl?.trim() || CONTACTO_OFICIAL.linkedinUrl,
    whatsappNumero: fila?.whatsappNumero?.trim() || CONTACTO_OFICIAL.whatsappNumero,
    whatsappUrl: fila?.whatsappUrl?.trim() || CONTACTO_OFICIAL.whatsappUrl,
  };
}

/** YouTube, LinkedIn y WhatsApp del sitio público. */
export async function obtenerContacto(): Promise<ContactoSitio> {
  "use cache";
  cacheLife("hours");
  cacheTag("configuracion");

  if (!prisma.configuracionSitio) return CONTACTO_OFICIAL;
  const fila = await prisma.configuracionSitio.findUnique({
    where: { id: "sitio" },
    select: { youtubeUrl: true, linkedinUrl: true, whatsappNumero: true, whatsappUrl: true },
  });
  return aContacto(fila);
}

export async function obtenerContactoAdmin(): Promise<ContactoSitio> {
  const fila = await asegurarFila();
  return aContacto(fila);
}

export async function guardarContacto(entrada: ContactoSitio): Promise<Resultado<ContactoSitio>> {
  const contacto: ContactoSitio = {
    youtubeUrl: entrada.youtubeUrl.trim(),
    linkedinUrl: entrada.linkedinUrl.trim(),
    whatsappNumero: entrada.whatsappNumero.trim(),
    whatsappUrl: entrada.whatsappUrl.trim(),
  };
  const errorYoutube = urlHttps(contacto.youtubeUrl, "YouTube");
  if (errorYoutube) return { ok: false, error: errorYoutube };
  if (!contacto.youtubeUrl.includes("youtube.com") && !contacto.youtubeUrl.includes("youtu.be")) {
    return { ok: false, error: "El enlace de YouTube tiene que ser de youtube.com." };
  }
  const errorLinkedin = urlHttps(contacto.linkedinUrl, "LinkedIn");
  if (errorLinkedin) return { ok: false, error: errorLinkedin };
  if (!contacto.linkedinUrl.includes("linkedin.com")) {
    return { ok: false, error: "El enlace de LinkedIn tiene que ser de linkedin.com." };
  }
  const digitos = contacto.whatsappNumero.replace(/\D/g, "");
  if (digitos.length < 8 || digitos.length > 15) {
    return { ok: false, error: "El número de WhatsApp no es válido." };
  }
  const errorWhatsapp = urlHttps(contacto.whatsappUrl, "WhatsApp");
  if (errorWhatsapp) return { ok: false, error: errorWhatsapp };
  if (!contacto.whatsappUrl.includes("wa.me") && !contacto.whatsappUrl.includes("whatsapp.com")) {
    return { ok: false, error: "El enlace de WhatsApp tiene que ser de wa.me o whatsapp.com." };
  }

  await asegurarFila();
  await prisma.configuracionSitio.update({
    where: { id: "sitio" },
    data: contacto,
  });
  updateTag("configuracion");
  return { ok: true, datos: contacto };
}

/** Vuelve al estado guardado en respaldoJson (un paso atrás). */
export async function deshacerMarca(): Promise<Resultado<{ id: string }>> {
  const fila = await asegurarFila();
  if (!fila.respaldoJson) return { ok: false, error: "No hay un cambio anterior para deshacer." };
  const previo = leerRespaldo(fila.respaldoJson);
  if (!previo) return { ok: false, error: "El respaldo está dañado. Usa «Restaurar marca oficial»." };
  return escribir(previo);
}
