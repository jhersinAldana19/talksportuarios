// Datos generales del sitio. Se usan en el layout, metadatos, JSON-LD y el seed.
// Fuente: docs/datos-reales.json

export const SITIO = {
  nombre: "Talks Portuarios",
  lema: "Espacios para aprender, compartir y conectar",
  descripcion:
    "Portal del sector marítimo-portuario peruano. Talks, noticias y eventos de la comunidad, desde el Callao.",
  url: "https://talksportuarios.com",
  fundacion: "2020",
  fundadora: "Stephany Del Pino",
  ciudad: "Callao",
  pais: "PE",
  telefono: "+51 997 000 170",
  // Link de WhatsApp Business: no admite mensaje prellenado (?text=); el saludo lo configura la cuenta.
  whatsapp: "https://wa.me/message/CT2HK4NK3NHZE1",
  youtube: "https://www.youtube.com/@TalksPortuarios",
  linkedin: "https://www.linkedin.com/company/talks-portuarios/",
} as const;

/** GA4 de la cuenta Talks Portuarios (tecportglobal2026@gmail.com). Es público: va en el HTML. */
export const ANALITICA = "G-T11BGQXE3N";

export type ContactoSitio = {
  youtubeUrl: string;
  linkedinUrl: string;
  whatsappNumero: string;
  whatsappUrl: string;
};

/** Valores actuales. El panel puede reemplazarlos; si la BD no responde, el sitio usa estos. */
export const CONTACTO_OFICIAL: ContactoSitio = {
  youtubeUrl: SITIO.youtube,
  linkedinUrl: SITIO.linkedin,
  whatsappNumero: SITIO.telefono,
  whatsappUrl: SITIO.whatsapp,
};

export function enlaceWhatsapp(): string {
  return SITIO.whatsapp;
}
