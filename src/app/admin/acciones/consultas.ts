"use server";

import { redirect } from "next/navigation";
import { texto } from "@/lib/formulario";
import { exigirAdmin } from "@/lib/sesion";
import { cambiarEstadoConsulta, eliminarConsulta as eliminarConsultaEnServicio } from "@/services/consultas";

function filtroValido(valor: string) {
  if (valor === "atendidas" || valor === "todas") return valor;
  return "pendientes";
}

export async function marcarConsulta(formData: FormData) {
  await exigirAdmin();
  const filtro = filtroValido(texto(formData, "filtro"));
  const resultado = await cambiarEstadoConsulta(texto(formData, "id"), texto(formData, "estado"));
  if (!resultado.ok) redirect(`/admin/consultas?estado=${filtro}&error=${encodeURIComponent(resultado.error)}`);
  redirect(`/admin/consultas?estado=${filtro}`);
}

export async function eliminarConsulta(formData: FormData) {
  await exigirAdmin();
  const filtro = filtroValido(texto(formData, "filtro"));
  const resultado = await eliminarConsultaEnServicio(texto(formData, "id"));
  if (!resultado.ok) redirect(`/admin/consultas?estado=${filtro}&error=${encodeURIComponent(resultado.error)}`);
  redirect(`/admin/consultas?estado=${filtro}`);
}
