/** Secciones del módulo Configuración (única fuente para menú vertical y rutas). */
export const SECCIONES_CONFIGURACION = [
  {
    id: "cuenta",
    href: "/admin/configuracion/cuenta",
    texto: "Mi cuenta",
    descripcionCorta: "Perfil, foto y contraseña",
    descripcion: "Tu foto de perfil, nombre, correo y contraseña de acceso al panel.",
  },
  {
    id: "marca",
    href: "/admin/configuracion/marca",
    texto: "Marca del sitio",
    descripcionCorta: "Hero, logos y colores",
    descripcion: "Imagen principal del inicio, logos y colores del sitio público. Los cambios se ven al momento.",
  },
  {
    id: "contacto",
    href: "/admin/configuracion/contacto",
    texto: "Contacto",
    descripcionCorta: "YouTube, LinkedIn y WhatsApp",
    descripcion: "Los enlaces del menú, el pie y el botón verde, y el número que se muestra en Contacto.",
  },
  {
    id: "acceso",
    href: "/admin/configuracion/acceso",
    texto: "Acceso",
    descripcionCorta: "Administradores del panel",
    descripcion: "Quién puede entrar al panel y alta de administradores.",
  },
] as const;

export type IdSeccionConfiguracion = (typeof SECCIONES_CONFIGURACION)[number]["id"];

export function seccionConfiguracionPorRuta(ruta: string) {
  return SECCIONES_CONFIGURACION.find((s) => ruta === s.href || ruta.startsWith(`${s.href}/`));
}
