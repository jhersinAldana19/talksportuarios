import { cacheLife, cacheTag, updateTag } from "next/cache";
import { Estado } from "@/generated/prisma/enums";
import { fechaMediodiaLima } from "@/lib/formato";
import { prisma } from "@/lib/prisma";
import { slugify, slugValido } from "@/lib/slug";
import { borrarImagenSiQuedaLibre } from "@/services/imagenes";
import type { Resultado } from "@/services/talks";

const incluirImagenes = {
  imagenes: {
    orderBy: { orden: "asc" as const },
    select: { url: true, orden: true, esPortada: true, leyenda: true, alt: true },
  },
};

export type NoticiaConImagenes = Awaited<ReturnType<typeof listarNoticiasAdmin>>[number];

export type ImagenNoticia = { url: string; esPortada: boolean; leyenda: string; alt: string };

export type EntradaNoticia = {
  titulo: string;
  slug: string;
  extracto: string;
  contenido: string;
  fecha: string;
  autor: string;
  estado: string;
  patrocinado: boolean;
  imagenes: ImagenNoticia[];
};

function parrafos(texto: string) {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function extractoDe(noticia: { extracto: string | null; contenido: string }) {
  const propio = noticia.extracto?.trim();
  if (propio) return propio;
  const primero = parrafos(noticia.contenido)[0] ?? "";
  return primero.length > 180 ? `${primero.slice(0, 177).trimEnd()}…` : primero;
}

export function portadaDe(imagenes: { url: string; esPortada: boolean; orden: number }[]) {
  return imagenes.find((img) => img.esPortada)?.url ?? imagenes[0]?.url ?? null;
}

function preparar(entrada: EntradaNoticia) {
  const titulo = entrada.titulo.trim();
  const contenido = entrada.contenido.trim();
  const autor = entrada.autor.trim() || "Talks Portuarios";
  const extracto = entrada.extracto.trim();
  const slug = slugify(entrada.slug.trim() || titulo);
  const fecha = fechaMediodiaLima(entrada.fecha);

  if (titulo.length < 8 || titulo.length > 200) {
    return { ok: false as const, error: "El título tiene que decir de qué trata la nota." };
  }
  if (!slugValido(slug)) return { ok: false as const, error: "La dirección de la nota no es válida." };
  if (parrafos(contenido).length === 0 || contenido.length < 40) {
    return { ok: false as const, error: "Escribe el texto de la nota." };
  }
  if (contenido.length > 20000) return { ok: false as const, error: "El texto es demasiado largo." };
  if (!fecha) return { ok: false as const, error: "La fecha no es válida." };
  if (autor.length > 120) return { ok: false as const, error: "El nombre del autor es demasiado largo." };
  if (extracto.length > 400) return { ok: false as const, error: "El extracto es demasiado largo." };
  if (entrada.estado !== "BORRADOR" && entrada.estado !== "PUBLICADO") {
    return { ok: false as const, error: "El estado no es válido." };
  }

  const imagenes: ImagenNoticia[] = [];
  for (const img of entrada.imagenes) {
    if (!img.url.startsWith("/imagenes/")) continue;
    const leyenda = img.leyenda.trim();
    const alt = img.alt.trim();
    if (leyenda.length > 300) return { ok: false as const, error: "La leyenda de una foto es demasiado larga." };
    if (alt.length > 180) return { ok: false as const, error: "El texto alternativo de una foto es demasiado largo." };
    imagenes.push({ url: img.url, esPortada: img.esPortada, leyenda, alt });
  }
  if (imagenes.length > 0 && !imagenes.some((img) => img.esPortada)) imagenes[0].esPortada = true;

  return {
    ok: true as const,
    datos: {
      titulo,
      slug,
      contenido,
      extracto: extracto || null,
      autor,
      fecha,
      estado: entrada.estado as Estado,
      patrocinado: entrada.patrocinado,
      imagenes,
    },
  };
}

export async function listarNoticiasPublicadas() {
  "use cache";
  cacheLife("hours");
  cacheTag("noticias");

  return prisma.noticia.findMany({
    where: { estado: "PUBLICADO" },
    orderBy: { fechaPublicacion: "desc" },
    include: incluirImagenes,
  });
}

export async function listarNoticiasRecientes(limite = 3) {
  const todas = await listarNoticiasPublicadas();
  return todas.slice(0, limite);
}

export async function listarSlugsNoticias() {
  const todas = await listarNoticiasPublicadas();
  return todas.map((n) => n.slug);
}

export async function obtenerNoticiaPorSlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("noticias");
  cacheTag(`noticia:${slug}`);

  return prisma.noticia.findFirst({
    where: { slug, estado: "PUBLICADO" },
    include: incluirImagenes,
  });
}

export async function listarNoticiasAdmin() {
  return prisma.noticia.findMany({
    orderBy: { fechaPublicacion: "desc" },
    include: incluirImagenes,
  });
}

export async function obtenerNoticiaAdmin(id: string) {
  return prisma.noticia.findUnique({ where: { id }, include: incluirImagenes });
}

async function slugLibre(slug: string, id?: string) {
  const otra = await prisma.noticia.findUnique({ where: { slug }, select: { id: true } });
  return !otra || otra.id === id;
}

function datosImagenes(imagenes: ImagenNoticia[]) {
  return imagenes.map((img, orden) => ({
    url: img.url,
    orden,
    esPortada: img.esPortada,
    leyenda: img.leyenda,
    alt: img.alt,
  }));
}

export async function crearNoticia(entrada: EntradaNoticia): Promise<Resultado<{ id: string }>> {
  const preparado = preparar(entrada);
  if (!preparado.ok) return preparado;
  if (!(await slugLibre(preparado.datos.slug))) {
    return { ok: false, error: "Ya hay una nota con esa dirección." };
  }
  const { imagenes, fecha, ...resto } = preparado.datos;
  const noticia = await prisma.noticia.create({
    data: {
      ...resto,
      fechaPublicacion: fecha,
      imagenes: { create: datosImagenes(imagenes) },
    },
    select: { id: true },
  });
  updateTag("noticias");
  updateTag(`noticia:${resto.slug}`);
  return { ok: true, datos: noticia };
}

export async function actualizarNoticia(id: string, entrada: EntradaNoticia): Promise<Resultado<{ id: string }>> {
  const actual = await prisma.noticia.findUnique({ where: { id }, include: incluirImagenes });
  if (!actual) return { ok: false, error: "Esa nota ya no existe." };
  const preparado = preparar(entrada);
  if (!preparado.ok) return preparado;
  if (!(await slugLibre(preparado.datos.slug, id))) {
    return { ok: false, error: "Ya hay una nota con esa dirección." };
  }
  const { imagenes, fecha, ...resto } = preparado.datos;
  const urlsNuevas = new Set(imagenes.map((img) => img.url));
  const sobrantes = actual.imagenes.filter((img) => !urlsNuevas.has(img.url));

  await prisma.noticia.update({
    where: { id },
    data: {
      ...resto,
      fechaPublicacion: fecha,
      imagenes: { deleteMany: {}, create: datosImagenes(imagenes) },
    },
  });
  await Promise.all(sobrantes.map((img) => borrarImagenSiQuedaLibre(img.url)));
  updateTag("noticias");
  updateTag(`noticia:${resto.slug}`);
  if (actual.slug !== resto.slug) updateTag(`noticia:${actual.slug}`);
  return { ok: true, datos: { id } };
}

export async function contarNoticiasAdmin() {
  const [publicados, borradores] = await Promise.all([
    prisma.noticia.count({ where: { estado: "PUBLICADO" } }),
    prisma.noticia.count({ where: { estado: "BORRADOR" } }),
  ]);
  return { publicados, borradores };
}

export async function cambiarEstadoNoticia(id: string, estado: string): Promise<Resultado<{ id: string }>> {
  if (estado !== "BORRADOR" && estado !== "PUBLICADO") return { ok: false, error: "El estado no es válido." };
  const actual = await prisma.noticia.findUnique({ where: { id }, select: { slug: true } });
  if (!actual) return { ok: false, error: "Esa nota ya no existe." };
  await prisma.noticia.update({ where: { id }, data: { estado } });
  updateTag("noticias");
  updateTag(`noticia:${actual.slug}`);
  return { ok: true, datos: { id } };
}

export async function eliminarNoticia(id: string): Promise<Resultado<{ id: string }>> {
  const actual = await prisma.noticia.findUnique({ where: { id }, include: incluirImagenes });
  if (!actual) return { ok: false, error: "Esa nota ya no existe." };
  await prisma.noticia.delete({ where: { id } });
  await Promise.all(actual.imagenes.map((img) => borrarImagenSiQuedaLibre(img.url)));
  updateTag("noticias");
  updateTag(`noticia:${actual.slug}`);
  return { ok: true, datos: { id } };
}

/** Suma una visita a una nota publicada. El listado y un slug desconocido no cambian nada. */
export async function registrarVisitaNoticia(slug: string): Promise<void> {
  if (!slugValido(slug) || slug === "sin-noticias") return;
  await prisma.noticia.updateMany({
    where: { slug, estado: "PUBLICADO" },
    data: { visitas: { increment: 1 } },
  });
}

export type NoticiaVisitas = {
  id: string;
  titulo: string;
  detalle: string;
  visitas: number;
};

export type AnioVisitasNoticia = {
  anio: number;
  total: number;
  noticias: NoticiaVisitas[];
};

/** Visitas de cada ficha publicada, agrupadas por el año de publicación (Lima). */
export async function visitasNoticiasPorAnioAdmin(): Promise<{ total: number; anios: AnioVisitasNoticia[] }> {
  const filas = await prisma.noticia.findMany({
    where: { estado: "PUBLICADO" },
    select: { id: true, titulo: true, visitas: true, fechaPublicacion: true },
  });

  const anioDe = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric" });
  const fechaDe = new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const grupos = new Map<number, AnioVisitasNoticia>();
  let total = 0;

  for (const fila of filas) {
    total += fila.visitas;
    const anio = Number(anioDe.format(fila.fechaPublicacion));
    const grupo = grupos.get(anio) ?? { anio, total: 0, noticias: [] };
    grupo.total += fila.visitas;
    grupo.noticias.push({
      id: fila.id,
      titulo: fila.titulo,
      detalle: fechaDe.format(fila.fechaPublicacion),
      visitas: fila.visitas,
    });
    grupos.set(anio, grupo);
  }

  for (const grupo of grupos.values()) {
    grupo.noticias.sort((a, b) => b.visitas - a.visitas || a.titulo.localeCompare(b.titulo, "es"));
  }

  return { total, anios: [...grupos.values()].sort((a, b) => b.anio - a.anio) };
}
