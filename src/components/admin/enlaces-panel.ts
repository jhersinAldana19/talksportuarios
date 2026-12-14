/** Enlaces del menú lateral (única fuente). */
export const ENLACES_PANEL = [
  { id: "inicio", href: "/admin", texto: "Inicio" },
  { id: "talks", href: "/admin/talks", texto: "Talks" },
  { id: "invitados", href: "/admin/invitados", texto: "Invitados" },
  { id: "eventos", href: "/admin/eventos", texto: "Eventos" },
  { id: "noticias", href: "/admin/noticias", texto: "Noticias" },
  { id: "voces", href: "/admin/voces", texto: "Voces" },
  { id: "partners", href: "/admin/partners", texto: "Partners" },
  { id: "destacados", href: "/admin/destacados", texto: "Destacados" },
  { id: "consultas", href: "/admin/consultas", texto: "Consultas" },
  { id: "configuracion", href: "/admin/configuracion", texto: "Configuración" },
] as const;

export type IdEnlacePanel = (typeof ENLACES_PANEL)[number]["id"];
