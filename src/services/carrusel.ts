import { cacheLife, cacheTag, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { borrarImagenSiQuedaLibre, borrarImagenSubida } from "@/services/imagenes";

export type SlidePublico = {
  id: string;
  imagenUrl: string;
  titulo: string;
  href: string | null;
  fecha: Date | null;
  patrocinado: boolean;
};

export type SlideAdmin = {
  id: string;
  imagenUrl: string;
  titulo: string | null;
  orden: number;
  activo: boolean;
  noticiaId: string | null;
  noticia: { titulo: string; estado: string } | null;
};

export type OpcionNotaCarrusel = { id: string; titulo: string; estado: string };

const incluirNota = {
  noticia: { select: { titulo: true, slug: true, estado: true, fechaPublicacion: true, patrocinado: true } },
} as const;

export async function listarCarruselPublico(): Promise<SlidePublico[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("carrusel");
  cacheTag("noticias");

  const [filas, fotosDeNotas] = await Promise.all([
    prisma.slideCarrusel.findMany({
      where: { activo: true },
      orderBy: [{ orden: "asc" }, { createdAt: "asc" }],
      include: incluirNota,
    }),
    prisma.noticiaImagen.findMany({ select: { url: true } }),
  ]);
  const urlsDeNotas = new Set(fotosDeNotas.map((foto) => foto.url));

  return filas
    .filter((fila) => !urlsDeNotas.has(fila.imagenUrl))
    .filter((fila) => !fila.noticia || fila.noticia.estado === "PUBLICADO")
    .map((fila) => ({
      id: fila.id,
      imagenUrl: fila.imagenUrl,
      titulo: fila.titulo?.trim() || "",
      href: fila.noticia ? `/noticias/${fila.noticia.slug}` : null,
      fecha: null,
      patrocinado: false,
    }));
}

export async function listarSlidesAdmin(): Promise<SlideAdmin[]> {
  const filas = await prisma.slideCarrusel.findMany({
    orderBy: [{ orden: "asc" }, { createdAt: "asc" }],
    include: { noticia: { select: { titulo: true, estado: true } } },
  });
  return filas;
}

export async function obtenerSlideAdmin(id: string) {
  return prisma.slideCarrusel.findUnique({
    where: { id },
    include: { noticia: { select: { titulo: true, estado: true } } },
  });
}

export async function listarNotasParaCarrusel(): Promise<OpcionNotaCarrusel[]> {
  return prisma.noticia.findMany({
    orderBy: { fechaPublicacion: "desc" },
    select: { id: true, titulo: true, estado: true },
  });
}

async function notaValida(noticiaId: string | null) {
  if (!noticiaId) return true;
  const nota = await prisma.noticia.findUnique({ where: { id: noticiaId }, select: { id: true } });
  return Boolean(nota);
}

async function siguienteOrden() {
  const ultimo = await prisma.slideCarrusel.aggregate({ _max: { orden: true } });
  return (ultimo._max.orden ?? -1) + 1;
}

export async function crearSlides(entrada: {
  urls: string[];
  titulo: string;
  noticiaId: string;
  activo: boolean;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const urls = entrada.urls.filter((url) => url.startsWith("/imagenes/"));
  if (urls.length === 0) return { ok: false, error: "Adjunta al menos una imagen." };
  const titulo = entrada.titulo.trim();
  if (titulo.length > 200) return { ok: false, error: "El título es demasiado largo." };
  const noticiaId = entrada.noticiaId.trim() || null;
  if (!(await notaValida(noticiaId))) return { ok: false, error: "La nota elegida ya no existe." };

  let orden = await siguienteOrden();
  await prisma.slideCarrusel.createMany({
    data: urls.map((imagenUrl) => ({
      imagenUrl,
      titulo: titulo || null,
      noticiaId,
      activo: entrada.activo,
      orden: orden++,
    })),
  });
  updateTag("carrusel");
  return { ok: true };
}

export async function actualizarSlide(
  id: string,
  entrada: { imagenUrl: string; titulo: string; noticiaId: string; orden: string; activo: boolean },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actual = await prisma.slideCarrusel.findUnique({ where: { id }, select: { id: true, imagenUrl: true } });
  if (!actual) return { ok: false, error: "Esa imagen ya no está en el carrusel." };
  const imagenUrl = entrada.imagenUrl.trim();
  if (!imagenUrl.startsWith("/imagenes/")) return { ok: false, error: "Adjunta la imagen del carrusel." };
  const titulo = entrada.titulo.trim();
  if (titulo.length > 200) return { ok: false, error: "El título es demasiado largo." };
  const noticiaId = entrada.noticiaId.trim() || null;
  if (!(await notaValida(noticiaId))) return { ok: false, error: "La nota elegida ya no existe." };
  const orden = Number.parseInt(entrada.orden, 10);
  if (!Number.isFinite(orden) || orden < 0 || orden > 999) {
    return { ok: false, error: "El orden tiene que ser un número entre 0 y 999." };
  }

  await prisma.slideCarrusel.update({
    where: { id },
    data: { imagenUrl, titulo: titulo || null, noticiaId, orden, activo: entrada.activo },
  });
  if (actual.imagenUrl !== imagenUrl) await borrarImagenSiQuedaLibre(actual.imagenUrl);
  updateTag("carrusel");
  return { ok: true };
}

export async function eliminarSlide(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const actual = await prisma.slideCarrusel.findUnique({ where: { id }, select: { imagenUrl: true } });
  if (!actual) return { ok: false, error: "Esa imagen ya no está en el carrusel." };
  await prisma.slideCarrusel.delete({ where: { id } });
  await borrarImagenSiQuedaLibre(actual.imagenUrl);
  updateTag("carrusel");
  return { ok: true };
}

/** Si la subida se guardó y luego falló el alta, se descartan esos archivos nuevos. */
export async function descartarImagenesNuevas(urls: string[]) {
  await Promise.all(urls.map((url) => borrarImagenSubida(url)));
}
