import nodemailer, { type Transporter } from "nodemailer";

// Envío de correos por SMTP (por ahora, una cuenta Gmail con "contraseña de aplicación").
// Se configura solo con variables del .env; cambiar de proveedor no toca el código:
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CORREO_REMITENTE (opcional).
// Si faltan, no se envía nada y la web sigue funcionando (las consultas se guardan igual).

let transporte: Transporter | null = null;

function configuracion() {
  const host = process.env.SMTP_HOST?.trim();
  const usuario = process.env.SMTP_USER?.trim();
  const clave = process.env.SMTP_PASS?.replace(/\s+/g, ""); // Google muestra la clave con espacios.
  if (!host || !usuario || !clave) return null;
  const puerto = Number(process.env.SMTP_PORT) || 465;
  return { host, puerto, usuario, clave };
}

export function correoConfigurado(): boolean {
  return configuracion() !== null;
}

function obtenerTransporte(): Transporter | null {
  if (transporte) return transporte;
  const conf = configuracion();
  if (!conf) return null;
  transporte = nodemailer.createTransport({
    host: conf.host,
    port: conf.puerto,
    secure: conf.puerto === 465,
    auth: { user: conf.usuario, pass: conf.clave },
  });
  return transporte;
}

export type Correo = {
  para: string[];
  asunto: string;
  html: string;
  texto: string;
  /** A quién va la respuesta al pulsar "Responder". */
  responderA?: string;
};

/** Envía un correo. Nunca lanza error: devuelve false y lo deja en el log del servidor. */
export async function enviarCorreo(correo: Correo): Promise<boolean> {
  const t = obtenerTransporte();
  if (!t) {
    console.warn("[correo] SMTP sin configurar: no se envía", JSON.stringify(correo.asunto));
    return false;
  }
  if (correo.para.length === 0) {
    console.warn("[correo] sin destinatarios: no se envía", JSON.stringify(correo.asunto));
    return false;
  }
  const remitente = process.env.CORREO_REMITENTE?.trim() || `Talks Portuarios <${process.env.SMTP_USER?.trim()}>`;
  try {
    await t.sendMail({
      from: remitente,
      to: correo.para,
      replyTo: correo.responderA,
      subject: correo.asunto.replace(/[\r\n]+/g, " "),
      html: correo.html,
      text: correo.texto,
    });
    return true;
  } catch (error) {
    console.error("[correo] fallo al enviar", JSON.stringify(correo.asunto), error);
    return false;
  }
}

/** Escapa texto escrito por visitantes antes de meterlo en el HTML del correo. */
export function escaparHtml(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Lista de correos separados por coma (p. ej. AVISO_CONSULTAS_A). */
export function listaCorreos(valor: string | undefined): string[] {
  return (valor ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter((c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c));
}
