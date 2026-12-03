"use server";

import { redirect } from "next/navigation";
import { texto, type EstadoFormulario } from "@/lib/formulario";
import { exigirAdmin } from "@/lib/sesion";
import {
  actualizarSlide,
  crearSlides,
  descartarImagenesNuevas,
  eliminarSlide as eliminarEnServicio,
} from "@/services/carrusel";
import { guardarImagenSubida, imagenDelFormulario } from "@/services/imagenes";

export async function guardarSlidesNuevos(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirAdmin();
  const nuevas: string[] = [];
  for (const archivo of formData.getAll("fotos")) {
    if (!(archivo instanceof File) || archivo.size === 0) continue;
    const subida = await guardarImagenSubida(archivo, "ancha");
    if (!subida.ok) {
      await descartarImagenesNuevas(nuevas);
      return { error: subida.error };
    }
    nuevas.push(subida.url);
  }

  const resultado = await crearSlides({
    urls: nuevas,
    titulo: texto(formData, "titulo"),
    noticiaId: texto(formData, "noticiaId"),
    activo: true,
  });
  if (!resultado.ok) {
    await descartarImagenesNuevas(nuevas);
    return { error: resultado.error };
  }
  redirect("/admin/noticias/carrusel");
}

export async function guardarSlide(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirAdmin();
  const imagen = await imagenDelFormulario(formData, "imagen", "ancha");
  if (!imagen.ok) return { error: imagen.error };

  const resultado = await actualizarSlide(texto(formData, "id"), {
    imagenUrl: imagen.url,
    titulo: texto(formData, "titulo"),
    noticiaId: texto(formData, "noticiaId"),
    orden: texto(formData, "orden"),
    activo: true,
  });
  if (!resultado.ok) {
    if (imagen.nueva) await descartarImagenesNuevas([imagen.nueva]);
    return { error: resultado.error };
  }
  redirect("/admin/noticias/carrusel");
}

export async function eliminarSlide(formData: FormData) {
  await exigirAdmin();
  const resultado = await eliminarEnServicio(texto(formData, "id"));
  if (!resultado.ok) redirect(`/admin/noticias/carrusel?error=${encodeURIComponent(resultado.error)}`);
  redirect("/admin/noticias/carrusel");
}
