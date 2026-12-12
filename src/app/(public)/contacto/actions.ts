"use server";

import { texto, type EstadoFormulario } from "@/lib/formulario";
import { idiomaDe } from "@/lib/idioma";
import { after } from "next/server";
import { avisarConsultaNueva, crearConsulta } from "@/services/consultas";
import { traducirTexto } from "@/services/traduccion";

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
  if (!resultado.ok) {
    return { error: await traducirTexto(idiomaDe(texto(formData, "idioma")), resultado.error) };
  }
  // after(): el aviso por correo se envía cuando la respuesta ya salió hacia el visitante,
  // así el formulario no espera al servidor de correo (y si este falla, al visitante no le afecta).
  const { consulta } = resultado;
  after(() => avisarConsultaNueva(consulta));
  return { enviado: true };
}
