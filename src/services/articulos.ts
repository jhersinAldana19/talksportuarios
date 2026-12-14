import { cacheLife, cacheTag, updateTag } from "next/cache";
import { Estado } from "@/generated/prisma/enums";
import { fechaMediodiaLima } from "@/lib/formato";
import { prisma } from "@/lib/prisma";
import { slugify, slugValido } from "@/lib/slug";
import { borrarImagenSiQuedaLibre } from "@/services/imagenes";
import type { Resultado } from "@/services/talks";

const incluirImagenes = { imagenes: { orderBy: { orden: "asc" as const } } };

export type ImagenArticulo = { url: string; esPortada: boolean };

export type EntradaArticulo = {
  titulo: string;
  slug: string;
  extracto: string;
  contenido: string;
  fecha: string;
  autor: string;
  estado: string;
  patrocinado: boolean;
  imagenes: ImagenArticulo[];
};

export type BloqueArticulo =
  | { tipo: "parrafo"; texto: string }
  | { tipo: "titulo"; texto: string }
  | { tipo: "lista"; items: string[] }
  | { tipo: "pasos"; items: string[] };

function parrafos(texto: string) {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** El texto del panel: párrafo, subtítulo (##), lista (- ) o pasos (1. ). */
export function bloquesDe(texto: string): BloqueArticulo[] {
  return parrafos(texto).map((parte) => {
    if (parte.startsWith("## ")) return { tipo: "titulo", texto: parte.replace(/^##\s+/, "").trim() };
    const lineas = parte
      .split("\n")
      .map((linea) => linea.trim())
      .filter(Boolean);
    if (lineas.length > 0 && lineas.every((linea) => linea.startsWith("- "))) {
      return { tipo: "lista", items: lineas.map((linea) => linea.slice(2).trim()) };
    }
    if (lineas.length > 1 && lineas.every((linea) => /^\d+\.\s/.test(linea))) {
      return { tipo: "pasos", items: lineas.map((linea) => linea.replace(/^\d+\.\s/, "").trim()) };
    }
    return { tipo: "parrafo", texto: lineas.join(" ") };
  });
}

export function extractoDe(articulo: { extracto: string | null; contenido: string }) {
  const propio = articulo.extracto?.trim();
  if (propio) return propio;
  const primero = bloquesDe(articulo.contenido).find((bloque) => bloque.tipo === "parrafo");
  const texto = primero && primero.tipo === "parrafo" ? primero.texto : "";
  return texto.length > 180 ? `${texto.slice(0, 177).trimEnd()}…` : texto;
}

export function portadaDe(imagenes: { url: string; esPortada: boolean }[]) {
  return imagenes.find((img) => img.esPortada)?.url ?? imagenes[0]?.url ?? null;
}

function rutaDeImagen(url: string) {
  return url.startsWith("/imagenes/") || url.startsWith("/voces/");
}

function preparar(entrada: EntradaArticulo) {
  const titulo = entrada.titulo.trim();
  const contenido = entrada.contenido.trim();
  const autor = entrada.autor.trim() || "Talks Portuarios";
  const extracto = entrada.extracto.trim();
  const slug = slugify(entrada.slug.trim() || titulo);
  const fecha = fechaMediodiaLima(entrada.fecha);

  if (titulo.length < 8 || titulo.length > 220) {
    return { ok: false as const, error: "El título tiene que decir de qué trata el artículo." };
  }
  if (!slugValido(slug)) return { ok: false as const, error: "La dirección del artículo no es válida." };
  if (bloquesDe(contenido).length === 0 || contenido.length < 80) {
    return { ok: false as const, error: "Escribe el texto del artículo." };
  }
  if (contenido.length > 40000) return { ok: false as const, error: "El texto es demasiado largo." };
  if (!fecha) return { ok: false as const, error: "La fecha no es válida." };
  if (autor.length > 120) return { ok: false as const, error: "El nombre del autor es demasiado largo." };
  if (extracto.length > 400) return { ok: false as const, error: "El extracto es demasiado largo." };
  if (entrada.estado !== "BORRADOR" && entrada.estado !== "PUBLICADO") {
    return { ok: false as const, error: "El estado no es válido." };
  }

  const imagenes = entrada.imagenes.filter((img) => rutaDeImagen(img.url));
  if (imagenes.length === 0) return { ok: false as const, error: "El artículo necesita al menos una imagen." };
  if (!imagenes.some((img) => img.esPortada)) imagenes[0].esPortada = true;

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

export async function listarArticulosPublicados() {
  "use cache";
  cacheLife("hours");
  cacheTag("voces");

  return prisma.articulo.findMany({
    where: { estado: "PUBLICADO" },
    orderBy: { fechaPublicacion: "desc" },
    include: incluirImagenes,
  });
}

export async function listarSlugsArticulos() {
  const todos = await listarArticulosPublicados();
  return todos.map((articulo) => articulo.slug);
}

export async function obtenerArticuloPorSlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("voces");
  cacheTag(`voz:${slug}`);

  return prisma.articulo.findFirst({
    where: { slug, estado: "PUBLICADO" },
    include: incluirImagenes,
  });
}

export async function listarArticulosAdmin() {
  return prisma.articulo.findMany({
    orderBy: { fechaPublicacion: "desc" },
    include: incluirImagenes,
  });
}

export async function obtenerArticuloAdmin(id: string) {
  return prisma.articulo.findUnique({ where: { id }, include: incluirImagenes });
}

async function slugLibre(slug: string, id?: string) {
  const otro = await prisma.articulo.findUnique({ where: { slug }, select: { id: true } });
  return !otro || otro.id === id;
}

function datosImagenes(imagenes: ImagenArticulo[]) {
  return imagenes.map((img, orden) => ({ url: img.url, orden, esPortada: img.esPortada }));
}

export async function crearArticulo(entrada: EntradaArticulo): Promise<Resultado<{ id: string }>> {
  const preparado = preparar(entrada);
  if (!preparado.ok) return preparado;
  if (!(await slugLibre(preparado.datos.slug))) {
    return { ok: false, error: "Ya hay un artículo con esa dirección." };
  }
  const { imagenes, fecha, ...resto } = preparado.datos;
  const articulo = await prisma.articulo.create({
    data: {
      ...resto,
      fechaPublicacion: fecha,
      imagenes: { create: datosImagenes(imagenes) },
    },
    select: { id: true },
  });
  updateTag("voces");
  updateTag(`voz:${resto.slug}`);
  return { ok: true, datos: articulo };
}

export async function actualizarArticulo(id: string, entrada: EntradaArticulo): Promise<Resultado<{ id: string }>> {
  const actual = await prisma.articulo.findUnique({ where: { id }, include: incluirImagenes });
  if (!actual) return { ok: false, error: "Ese artículo ya no existe." };
  const preparado = preparar(entrada);
  if (!preparado.ok) return preparado;
  if (!(await slugLibre(preparado.datos.slug, id))) {
    return { ok: false, error: "Ya hay un artículo con esa dirección." };
  }
  const { imagenes, fecha, ...resto } = preparado.datos;
  const urlsNuevas = new Set(imagenes.map((img) => img.url));
  const sobrantes = actual.imagenes.filter((img) => !urlsNuevas.has(img.url));

  await prisma.articulo.update({
    where: { id },
    data: {
      ...resto,
      fechaPublicacion: fecha,
      imagenes: { deleteMany: {}, create: datosImagenes(imagenes) },
    },
  });
  await Promise.all(sobrantes.map((img) => borrarImagenSiQuedaLibre(img.url)));
  updateTag("voces");
  updateTag(`voz:${resto.slug}`);
  if (actual.slug !== resto.slug) updateTag(`voz:${actual.slug}`);
  return { ok: true, datos: { id } };
}

export async function contarArticulosAdmin() {
  const [publicados, borradores] = await Promise.all([
    prisma.articulo.count({ where: { estado: "PUBLICADO" } }),
    prisma.articulo.count({ where: { estado: "BORRADOR" } }),
  ]);
  return { publicados, borradores };
}

export async function cambiarEstadoArticulo(id: string, estado: string): Promise<Resultado<{ id: string }>> {
  if (estado !== "BORRADOR" && estado !== "PUBLICADO") return { ok: false, error: "El estado no es válido." };
  const actual = await prisma.articulo.findUnique({ where: { id }, select: { slug: true } });
  if (!actual) return { ok: false, error: "Ese artículo ya no existe." };
  await prisma.articulo.update({ where: { id }, data: { estado } });
  updateTag("voces");
  updateTag(`voz:${actual.slug}`);
  return { ok: true, datos: { id } };
}

export async function eliminarArticulo(id: string): Promise<Resultado<{ id: string }>> {
  const actual = await prisma.articulo.findUnique({ where: { id }, include: incluirImagenes });
  if (!actual) return { ok: false, error: "Ese artículo ya no existe." };
  await prisma.articulo.delete({ where: { id } });
  await Promise.all(actual.imagenes.map((img) => borrarImagenSiQuedaLibre(img.url)));
  updateTag("voces");
  updateTag(`voz:${actual.slug}`);
  return { ok: true, datos: { id } };
}
