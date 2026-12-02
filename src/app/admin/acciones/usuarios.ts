"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { texto, type EstadoFormulario } from "@/lib/formulario";
import { exigirAdmin } from "@/lib/sesion";
import { actualizarAdmin, crearAdmin } from "@/services/admins";
import { borrarImagenSubida, imagenDelFormulario } from "@/services/imagenes";

const RUTA_ACCESO = "/admin/configuracion/acceso";

export async function crearUsuario(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirAdmin();
  const resultado = await crearAdmin({
    nombre: texto(formData, "nombre"),
    email: texto(formData, "email"),
    password: texto(formData, "password"),
    confirmacion: texto(formData, "confirmacion"),
  });
  if (!resultado.ok) return { error: resultado.error };
  redirect(RUTA_ACCESO);
}

export async function editarUsuario(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const sesion = await exigirAdmin();
  const id = texto(formData, "id");
  // La cuenta propia se edita en «Mi cuenta», que pide la contraseña actual.
  if (!id || id === sesion.user.id) return { error: "Tu propia cuenta se edita en Configuración > Cuenta." };

  const foto = await imagenDelFormulario(formData, "fotoUrl", "foto");
  if (!foto.ok) return { error: foto.error };

  const resultado = await actualizarAdmin(id, {
    nombre: texto(formData, "nombre"),
    email: texto(formData, "email"),
    fotoUrl: foto.url,
    password: texto(formData, "password"),
    confirmacion: texto(formData, "confirmacion"),
  });
  if (!resultado.ok) {
    await borrarImagenSubida(foto.nueva);
    return { error: resultado.error };
  }
  revalidatePath("/admin", "layout");
  redirect(`${RUTA_ACCESO}?ok=editado`);
}
