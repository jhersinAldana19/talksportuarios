"use server";

import { texto, type EstadoFormulario } from "@/lib/formulario";
import { crearConsulta } from "@/services/consultas";

export type EstadoContacto = EstadoFormulario & { enviado?: boolean };

export async function enviarConsulta(_previo: EstadoContacto, formData: FormData): Promise<EstadoContacto> {
  if (texto(formData, "sitioWeb").trim()) return { enviado: true };
  const resultado = await crearConsulta({
    nombre: texto(formData, "nombre"),
    email: texto(formData, "email"),
    telefono: texto(formData, "telefono"),
    empresa: texto(formData, "empresa"),
    pais: texto(formData, "pais"),
    motivo: texto(formData, "motivo"),
    mensaje: texto(formData, "mensaje"),
  });
  if (!resultado.ok) return { error: resultado.error };
  return { enviado: true };
}
