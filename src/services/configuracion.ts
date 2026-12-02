import { cacheLife, cacheTag, updateTag } from "next/cache";
import {
  esHexColor,
  MARCA_OFICIAL,
  MAX_SUBTITULO_HERO,
  MAX_TITULO_HERO,
  SUBTITULO_HERO_OFICIAL,
  TITULO_HERO_OFICIAL,
  type CampoImagenMarca,
  type MarcaSitio,
  type RespaldoMarca,
} from "@/lib/marca";
import { prisma } from "@/lib/prisma";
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
  heroUrl: string;
  heroTitulo?: string | null;
  heroSubtitulo?: string | null;
}): MarcaSitio {
  const marca: MarcaSitio = {
    colorPrimario: fila.colorPrimario,
    colorSecundario: fila.colorSecundario,
    colorTerciario: fila.colorTerciario,
    logoUrl: fila.logoUrl,
    logoContrasteUrl: fila.logoContrasteUrl ?? null,
    heroUrl: fila.heroUrl,
    heroTitulo: fila.heroTitulo ?? null,
    heroSubtitulo: fila.heroSubtitulo ?? null,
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
  if (!rutaValida(marca.logoUrl) || !rutaValida(marca.logoContrasteUrl) || !rutaValida(marca.heroUrl)) {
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
  return null;
}

function idsImagenes(...marcas: (MarcaSitio | null)[]): Set<string> {
  const ids = new Set<string>();
  for (const marca of marcas) {
    if (!marca) continue;
    for (const url of [marca.logoUrl, marca.logoContrasteUrl, marca.heroUrl]) {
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

/** Sube una imagen (hero o logo) y la publica en el sitio. */
export async function cambiarImagenMarca(
  campo: CampoImagenMarca,
  archivo: File | null,
): Promise<Resultado<{ id: string }>> {
  const subida = await guardarImagenSubida(archivo, campo === "heroUrl" ? "hero" : "logo");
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

/** Vuelve al estado guardado en respaldoJson (un paso atrás). */
export async function deshacerMarca(): Promise<Resultado<{ id: string }>> {
  const fila = await asegurarFila();
  if (!fila.respaldoJson) return { ok: false, error: "No hay un cambio anterior para deshacer." };
  const previo = leerRespaldo(fila.respaldoJson);
  if (!previo) return { ok: false, error: "El respaldo está dañado. Usa «Restaurar marca oficial»." };
  return escribir(previo);
}
