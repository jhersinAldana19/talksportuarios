import sharp from "sharp";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

// Imágenes subidas desde el panel. Se guardan en la propia base de datos (gratis, sin
// servicios externos ni límites de cuota) y se sirven en /imagenes/<id>.webp.
// Al subir, se convierten a WebP y se reducen a un tamaño razonable para la web.

/**
 * hero: ancho máx. 2880 (mín. 1280). logo: alto máx. 400, sin pérdida (mín. 60).
 * foto: retrato de invitado, máx. 800 × 800 (mín. 150). ancha: imagen de destacado, ancho máx. 1600 (mín. 400).
 * cuerpo: foto dentro del artículo, ancho máx. 1600 (mín. 20).
 */
export type UsoImagen = "hero" | "logo" | "foto" | "ancha" | "cuerpo";

/** Peso máximo del archivo original (antes de convertirlo). */
export const MAX_MB_IMAGEN = 10;
const MAX_BYTES = MAX_MB_IMAGEN * 1024 * 1024;
const FORMATOS = new Set(["jpeg", "png", "webp", "gif"]);
const RUTA = /^\/imagenes\/([a-z0-9]{20,40})\.webp$/;

type Resultado = { ok: true; url: string } | { ok: false; error: string };

export async function guardarImagenSubida(archivo: File | null, uso: UsoImagen): Promise<Resultado> {
  if (!archivo || archivo.size === 0) return { ok: false, error: "Elige una imagen." };
  if (archivo.size > MAX_BYTES) {
    return { ok: false, error: `La imagen pesa más de ${MAX_MB_IMAGEN} MB. Usa una versión más liviana.` };
  }

  const entrada = Buffer.from(await archivo.arrayBuffer());
  let formato: string | undefined;
  try {
    formato = (await sharp(entrada).metadata()).format;
  } catch {
    return { ok: false, error: "El archivo no es una imagen válida." };
  }
  if (!formato || !FORMATOS.has(formato)) {
    return { ok: false, error: "Formato no admitido. Usa JPG, PNG, WebP o GIF." };
  }

  // rotate() sin argumentos endereza las fotos según la orientación de la cámara.
  const base = sharp(entrada).rotate();
  const procesada =
    uso === "hero"
      ? base.resize({ width: 2880, withoutEnlargement: true }).webp({ quality: 82 })
      : uso === "logo"
        ? base.resize({ height: 400, withoutEnlargement: true }).webp({ lossless: true })
        : uso === "foto"
          ? base.resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 })
          : base.resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 });
  const { data, info } = await procesada.toBuffer({ resolveWithObject: true });

  if (uso === "hero" && info.width < 1280) {
    return { ok: false, error: `La imagen mide ${info.width} px de ancho. Para el hero se necesitan al menos 1280 px (mejor 2880).` };
  }
  if (uso === "logo" && info.height < 60) {
    return { ok: false, error: `El logo mide ${info.height} px de alto. Usa uno de al menos 120 px de alto.` };
  }
  if (uso === "foto" && Math.min(info.width, info.height) < 150) {
    return { ok: false, error: "La foto es muy pequeña. Usa una de al menos 300 × 300 px." };
  }
  if (uso === "ancha" && info.width < 400) {
    return { ok: false, error: `La imagen mide ${info.width} px de ancho. Usa una de al menos 800 px.` };
  }
  if (uso === "cuerpo" && info.width < 20) {
    return { ok: false, error: "La imagen es demasiado pequeña." };
  }

  const fila = await prisma.imagen.create({
    data: { tipo: "image/webp", datos: new Uint8Array(data), ancho: info.width, alto: info.height, bytes: data.length },
    select: { id: true },
  });
  return { ok: true, url: `/imagenes/${fila.id}.webp` };
}

/** Id de la imagen si la URL es de las subidas al panel (/imagenes/<id>.webp). */
export function idImagenDeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return RUTA.exec(url)?.[1] ?? null;
}

/** Ancho y alto reales de cada foto, para armar la galería sin recortar ni dejar huecos. */
export async function medidasDeUrls(urls: string[]) {
  "use cache";
  cacheLife("hours");
  cacheTag("noticias");

  const ids = [...new Set(urls.map((url) => idImagenDeUrl(url)).filter((id): id is string => id !== null))];
  const filas =
    ids.length === 0
      ? []
      : await prisma.imagen.findMany({
          where: { id: { in: ids } },
          select: { id: true, ancho: true, alto: true },
        });
  const mapa = new Map(filas.map((fila) => [fila.id, fila]));

  return urls.map((url) => {
    const fila = mapa.get(idImagenDeUrl(url) ?? "");
    return { url, ancho: fila?.ancho || 3, alto: fila?.alto || 2 };
  });
}

export async function obtenerImagen(id: string) {
  return prisma.imagen.findUnique({ where: { id }, select: { tipo: true, datos: true } });
}

export async function borrarImagenes(ids: string[]) {
  if (ids.length === 0) return;
  await prisma.imagen.deleteMany({ where: { id: { in: ids } } });
}

/** Borra la imagen si es de las subidas al panel. Rutas de /public o URLs externas se ignoran. */
export async function borrarImagenSubida(url: string | null | undefined) {
  const id = idImagenDeUrl(url);
  if (id) await borrarImagenes([id]);
}

/** Borra el archivo solo si ninguna nota, diapositiva ni destacado sigue usándolo. */
export async function borrarImagenSiQuedaLibre(url: string | null | undefined) {
  const id = idImagenDeUrl(url);
  if (!id || !url) return;
  const [enNotas, enCarrusel, enDestacados, enArticulos, enCuerpo] = await Promise.all([
    prisma.noticiaImagen.count({ where: { url } }),
    prisma.slideCarrusel.count({ where: { imagenUrl: url } }),
    prisma.destacado.count({ where: { imagenUrl: url } }),
    prisma.articuloImagen.count({ where: { url } }),
    prisma.articulo.count({ where: { contenido: { contains: url } } }),
  ]);
  if (enNotas + enCarrusel + enDestacados + enArticulos + enCuerpo === 0) await borrarImagenes([id]);
}

/** Tras guardar una ficha: si la imagen cambió, se borra la anterior subida al panel. */
export async function limpiarImagenReemplazada(anterior: string | null | undefined, nueva: string | null | undefined) {
  if (anterior && anterior !== nueva) await borrarImagenSubida(anterior);
}

/**
 * Lee un campo de imagen de los formularios del panel (componente CampoImagen):
 * si viene un archivo en «<campo>Archivo», lo sube; si no, usa la URL que ya tenía («<campo>»,
 * vacía si se quitó). `nueva` es la URL recién subida, para borrarla si luego falla el guardado.
 */
export async function imagenDelFormulario(
  formData: FormData,
  campo: string,
  uso: UsoImagen,
): Promise<{ ok: true; url: string; nueva: string | null } | { ok: false; error: string }> {
  const archivo = formData.get(`${campo}Archivo`);
  if (archivo instanceof File && archivo.size > 0) {
    const subida = await guardarImagenSubida(archivo, uso);
    if (!subida.ok) return subida;
    return { ok: true, url: subida.url, nueva: subida.url };
  }
  const actual = formData.get(campo);
  return { ok: true, url: typeof actual === "string" ? actual : "", nueva: null };
}
