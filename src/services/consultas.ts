import { EstadoConsulta, MotivoConsulta } from "@/generated/prisma/enums";
import { MOTIVOS_CONSULTA } from "@/lib/consultas";
import { prisma } from "@/lib/prisma";

export type EntradaConsulta = {
  nombre: string;
  email: string;
  telefono: string;
  empresa: string;
  pais: string;
  motivo: string;
  mensaje: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function opcional(valor: string, max: number, campo: string) {
  const limpio = valor.trim();
  if (!limpio) return { ok: true as const, valor: null };
  if (limpio.length > max) return { ok: false as const, error: `${campo} es demasiado largo.` };
  return { ok: true as const, valor: limpio };
}

export async function crearConsulta(entrada: EntradaConsulta) {
  const nombre = entrada.nombre.trim();
  const email = entrada.email.trim().toLowerCase();
  const mensaje = entrada.mensaje.trim();

  if (nombre.length < 2 || nombre.length > 120) {
    return { ok: false as const, error: "Escribe tu nombre." };
  }
  if (!EMAIL.test(email) || email.length > 200) {
    return { ok: false as const, error: "El correo no es válido." };
  }
  if (mensaje.length < 10 || mensaje.length > 4000) {
    return { ok: false as const, error: "El mensaje tiene que contar algo, en menos de 4.000 caracteres." };
  }
  if (!MOTIVOS_CONSULTA.includes(entrada.motivo as MotivoConsulta)) {
    return { ok: false as const, error: "Elige un motivo." };
  }

  const telefono = opcional(entrada.telefono, 40, "El teléfono");
  if (!telefono.ok) return telefono;
  if (telefono.valor && !/^[+\d][\d\s().-]{5,}$/.test(telefono.valor)) {
    return { ok: false as const, error: "El teléfono no es válido." };
  }
  const empresa = opcional(entrada.empresa, 120, "La empresa");
  if (!empresa.ok) return empresa;
  const pais = opcional(entrada.pais, 80, "El país");
  if (!pais.ok) return pais;

  const consulta = await prisma.consulta.create({
    data: {
      nombre,
      email,
      telefono: telefono.valor,
      empresa: empresa.valor,
      pais: pais.valor,
      motivo: entrada.motivo as MotivoConsulta,
      mensaje,
    },
  });
  return { ok: true as const, id: consulta.id };
}

export async function contarConsultasPendientes() {
  return prisma.consulta.count({ where: { estado: EstadoConsulta.PENDIENTE } });
}

export async function listarConsultasAdmin(estado: "pendientes" | "atendidas" | "todas") {
  const donde =
    estado === "pendientes"
      ? { estado: EstadoConsulta.PENDIENTE }
      : estado === "atendidas"
        ? { estado: EstadoConsulta.ATENDIDA }
        : {};
  return prisma.consulta.findMany({
    where: donde,
    orderBy: { createdAt: "desc" },
  });
}

export async function cambiarEstadoConsulta(id: string, estado: string) {
  if (estado !== EstadoConsulta.PENDIENTE && estado !== EstadoConsulta.ATENDIDA) {
    return { ok: false as const, error: "Ese estado no existe." };
  }
  const resultado = await prisma.consulta.updateMany({ where: { id }, data: { estado } });
  if (resultado.count === 0) return { ok: false as const, error: "No encontramos esa consulta." };
  return { ok: true as const };
}

export async function eliminarConsulta(id: string) {
  const resultado = await prisma.consulta.deleteMany({ where: { id } });
  if (resultado.count === 0) return { ok: false as const, error: "No encontramos esa consulta." };
  return { ok: true as const };
}
