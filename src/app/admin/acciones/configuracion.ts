"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { texto, type EstadoFormulario } from "@/lib/formulario";
import { CAMPOS_IMAGEN_MARCA, type CampoImagenMarca } from "@/lib/marca";
import { exigirAdmin } from "@/lib/sesion";
import {
  cambiarImagenMarca,
  deshacerMarca,
  guardarColores,
  guardarTextosHero,
  guardarTituloHeroNoticias,
  restaurarImagenMarca,
  restaurarMarcaOficial,
  guardarContacto,
} from "@/services/configuracion";

const RUTA_MARCA = "/admin/configuracion/marca";

/** Estado de los formularios de imagen: además del error, un aviso de éxito. */
export type EstadoImagen = EstadoFormulario & { ok?: string };

function invalidarSitio() {
  // El servicio ya hizo updateTag("configuracion"); aquí se refrescan las rutas.
  revalidatePath("/", "layout");
}

function campoImagen(formData: FormData): CampoImagenMarca | null {
  const campo = texto(formData, "campo");
  return (CAMPOS_IMAGEN_MARCA as string[]).includes(campo) ? (campo as CampoImagenMarca) : null;
}

export async function guardarConfiguracionMarca(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirAdmin();
  const confirmado = formData.get("confirmar") === "on" || formData.get("confirmar") === "true";
  if (!confirmado) {
    return { error: "Debes confirmar que quieres aplicar los cambios en el sitio público." };
  }

  const resultado = await guardarColores({
    colorPrimario: texto(formData, "colorPrimario"),
    colorSecundario: texto(formData, "colorSecundario"),
    colorTerciario: texto(formData, "colorTerciario"),
  });
  if (!resultado.ok) return { error: resultado.error };
  invalidarSitio();
  redirect(`${RUTA_MARCA}?ok=guardado`);
}

export async function subirImagenMarca(_previo: EstadoImagen, formData: FormData): Promise<EstadoImagen> {
  await exigirAdmin();
  const campo = campoImagen(formData);
  if (!campo) return { error: "Imagen no válida." };
  const archivo = formData.get("archivo");
  const resultado = await cambiarImagenMarca(campo, archivo instanceof File ? archivo : null);
  if (!resultado.ok) return { error: resultado.error };
  invalidarSitio();
  return { ok: "Imagen publicada. Ya se ve en el sitio." };
}

export async function guardarTextosInicio(_previo: EstadoImagen, formData: FormData): Promise<EstadoImagen> {
  await exigirAdmin();
  const restaurar = formData.get("restaurar") === "true";
  const resultado = await guardarTextosHero(
    restaurar ? { titulo: "", subtitulo: "" } : { titulo: texto(formData, "titulo"), subtitulo: texto(formData, "subtitulo") },
  );
  if (!resultado.ok) return { error: resultado.error };
  invalidarSitio();
  return { ok: restaurar ? "Se restauraron los textos originales." : "Textos publicados. Ya se ven en el inicio." };
}

export async function guardarTextoHeroNoticias(formData: FormData) {
  await exigirAdmin();
  const resultado = await guardarTituloHeroNoticias(texto(formData, "titulo"));
  if (!resultado.ok) {
    redirect(`/admin/noticias/carrusel?error=${encodeURIComponent(resultado.error)}`);
  }
  invalidarSitio();
  redirect("/admin/noticias/carrusel?ok=titulo");
}

export async function restaurarImagenOriginal(_previo: EstadoImagen, formData: FormData): Promise<EstadoImagen> {
  await exigirAdmin();
  const campo = campoImagen(formData);
  if (!campo) return { error: "Imagen no válida." };
  const resultado = await restaurarImagenMarca(campo);
  if (!resultado.ok) return { error: resultado.error };
  invalidarSitio();
  return { ok: "Se restauró la imagen original." };
}

export async function restaurarConfiguracionMarca(formData: FormData) {
  await exigirAdmin();
  const confirmado = formData.get("confirmar") === "on" || formData.get("confirmar") === "true";
  if (!confirmado) {
    redirect(`${RUTA_MARCA}?error=${encodeURIComponent("Confirma antes de restaurar la marca oficial.")}`);
  }
  const resultado = await restaurarMarcaOficial();
  if (!resultado.ok) {
    redirect(`${RUTA_MARCA}?error=${encodeURIComponent(resultado.error)}`);
  }
  invalidarSitio();
  redirect(`${RUTA_MARCA}?ok=restaurado`);
}

export async function deshacerConfiguracionMarca() {
  await exigirAdmin();
  const resultado = await deshacerMarca();
  if (!resultado.ok) {
    redirect(`${RUTA_MARCA}?error=${encodeURIComponent(resultado.error)}`);
  }
  invalidarSitio();
  redirect(`${RUTA_MARCA}?ok=deshecho`);
}

export async function guardarConfiguracionContacto(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirAdmin();
  const resultado = await guardarContacto({
    youtubeUrl: texto(formData, "youtubeUrl"),
    linkedinUrl: texto(formData, "linkedinUrl"),
    whatsappNumero: texto(formData, "whatsappNumero"),
    whatsappUrl: texto(formData, "whatsappUrl"),
  });
  if (!resultado.ok) return { error: resultado.error };
  invalidarSitio();
  redirect("/admin/configuracion/contacto?ok=guardado");
}
