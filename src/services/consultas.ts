import { EstadoConsulta, MotivoConsulta } from "@/generated/prisma/enums";
import { ETIQUETA_MOTIVO, MOTIVOS_CONSULTA } from "@/lib/consultas";
import { enviarCorreo, escaparHtml, listaCorreos } from "@/lib/correo";
import { prisma } from "@/lib/prisma";
import { SITIO } from "@/lib/sitio";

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
  return { ok: true as const, id: consulta.id, consulta };
}

type ConsultaAviso = {
  nombre: string;
  email: string;
  telefono: string | null;
  empresa: string | null;
  pais: string | null;
  motivo: MotivoConsulta;
  mensaje: string;
  createdAt: Date;
};

/**
 * Avisa por correo de una consulta nueva a AVISO_CONSULTAS_A (uno o varios, separados por coma).
 * "Responder" contesta directamente a quien escribió. Si el correo no está configurado
 * o falla, no pasa nada: la consulta ya está guardada y se ve en /admin/consultas.
 */
export async function avisarConsultaNueva(consulta: ConsultaAviso): Promise<boolean> {
  const para = listaCorreos(process.env.AVISO_CONSULTAS_A);
  const motivo = ETIQUETA_MOTIVO[consulta.motivo];
  const fecha = consulta.createdAt.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    dateStyle: "long",
    timeStyle: "short",
  });
  const enlacePanel = `${SITIO.url}/admin/consultas`;

  const filas: [string, string | null][] = [
    ["Nombre", consulta.nombre],
    ["Correo", consulta.email],
    ["Teléfono", consulta.telefono],
    ["Empresa", consulta.empresa],
    ["País", consulta.pais],
    ["Motivo", motivo],
    ["Fecha", fecha],
  ];
  const visibles = filas.filter((f): f is [string, string] => Boolean(f[1]));

  const html = `<!doctype html>
<html lang="es"><body style="margin:0;padding:24px;background:#F1F1F8;font-family:Arial,Helvetica,sans-serif;color:#1A1A1A">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden">
    <tr><td style="background:#252875;padding:18px 24px;color:#ffffff;font-size:18px">
      <strong>Talks Portuarios</strong> · Nueva consulta
    </td></tr>
    <tr><td style="padding:24px">
      <p style="margin:0 0 16px;font-size:15px">Llegó una consulta desde la página de contacto. Para contestar, pulsa <strong>Responder</strong>: tu respuesta irá directamente a ${escaparHtml(consulta.nombre)}.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;border-collapse:collapse">
        ${visibles
          .map(
            ([etiqueta, valor]) =>
              `<tr><td style="padding:6px 12px 6px 0;color:#252875;font-weight:bold;white-space:nowrap;vertical-align:top">${etiqueta}</td><td style="padding:6px 0">${escaparHtml(valor)}</td></tr>`,
          )
          .join("")}
      </table>
      <div style="margin:20px 0;padding:14px 16px;background:#F1F1F8;border-left:3px solid #DB165A;font-size:14px;line-height:1.55;white-space:pre-wrap">${escaparHtml(consulta.mensaje)}</div>
      <a href="${enlacePanel}" style="display:inline-block;background:#DB165A;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:6px;font-size:14px">Ver en el panel</a>
      <p style="margin:16px 0 0;font-size:12px;color:#666">Cuando la respondas, márcala como «Atendida» en el panel para que nadie la conteste dos veces.</p>
    </td></tr>
  </table>
</body></html>`;

  const texto = [
    "Nueva consulta desde la página de contacto de Talks Portuarios.",
    "",
    ...visibles.map(([etiqueta, valor]) => `${etiqueta}: ${valor}`),
    "",
    "Mensaje:",
    consulta.mensaje,
    "",
    `Ver en el panel: ${enlacePanel}`,
    "Cuando la respondas, márcala como «Atendida» en el panel.",
  ].join("\n");

  return enviarCorreo({
    para,
    asunto: `Nueva consulta (${motivo}): ${consulta.nombre}`,
    html,
    texto,
    responderA: consulta.email,
  });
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
