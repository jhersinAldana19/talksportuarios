"use server";

import { redirect } from "next/navigation";
import { texto, type EstadoFormulario } from "@/lib/formulario";
import { exigirAdmin } from "@/lib/sesion";
import { borrarImagenSubida, guardarImagenSubida } from "@/services/imagenes";
import {
  actualizarArticulo,
  cambiarEstadoArticulo as cambiarEstadoEnServicio,
  crearArticulo,
  eliminarArticulo as eliminarEnServicio,
  type EntradaArticulo,
  type ImagenArticulo,
} from "@/services/articulos";

function rutaDeImagen(url: string) {
  return url.startsWith("/imagenes/") || url.startsWith("/voces/");
}

async function imagenesDelFormulario(
  formData: FormData,
): Promise<{ ok: true; imagenes: ImagenArticulo[]; nuevas: string[] } | { ok: false; error: string }> {
  const actuales = formData
    .getAll("imagenUrl")
    .filter((valor): valor is string => typeof valor === "string" && rutaDeImagen(valor));
  const quitar = new Set(formData.getAll("quitar").filter((valor): valor is string => typeof valor === "string"));
  const portada = texto(formData, "portada");
  const imagenes = actuales
    .filter((url) => !quitar.has(url))
    .map((url) => ({ url, esPortada: url === portada }));
  const nuevas: string[] = [];

  for (const archivo of formData.getAll("fotos")) {
    if (!(archivo instanceof File) || archivo.size === 0) continue;
    const subida = await guardarImagenSubida(archivo, "ancha");
    if (!subida.ok) {
      await Promise.all(nuevas.map((url) => borrarImagenSubida(url)));
      return subida;
    }
    nuevas.push(subida.url);
    imagenes.push({ url: subida.url, esPortada: false });
  }

  if (imagenes.length > 0 && !imagenes.some((img) => img.esPortada)) imagenes[0].esPortada = true;
  return { ok: true, imagenes, nuevas };
}

function leer(formData: FormData, imagenes: ImagenArticulo[]): EntradaArticulo {
  return {
    titulo: texto(formData, "titulo"),
    slug: texto(formData, "slug"),
    extracto: texto(formData, "extracto"),
    contenido: texto(formData, "contenido"),
    fecha: texto(formData, "fecha"),
    autor: texto(formData, "autor"),
    estado: texto(formData, "estado"),
    patrocinado: formData.get("patrocinado") === "on",
    imagenes,
  };
}

export async function guardarArticulo(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirAdmin();
  const fotos = await imagenesDelFormulario(formData);
  if (!fotos.ok) return { error: fotos.error };

  const id = texto(formData, "id");
  const resultado = id
    ? await actualizarArticulo(id, leer(formData, fotos.imagenes))
    : await crearArticulo(leer(formData, fotos.imagenes));

  if (!resultado.ok) {
    await Promise.all(fotos.nuevas.map((url) => borrarImagenSubida(url)));
    return { error: resultado.error };
  }
  redirect("/admin/voces");
}

export async function cambiarEstadoArticulo(formData: FormData) {
  await exigirAdmin();
  const resultado = await cambiarEstadoEnServicio(texto(formData, "id"), texto(formData, "estado"));
  if (!resultado.ok) redirect(`/admin/voces?error=${encodeURIComponent(resultado.error)}`);
  redirect("/admin/voces");
}

export async function eliminarArticulo(formData: FormData) {
  await exigirAdmin();
  const resultado = await eliminarEnServicio(texto(formData, "id"));
  if (!resultado.ok) redirect(`/admin/voces?error=${encodeURIComponent(resultado.error)}`);
  redirect("/admin/voces");
}
