import type { Metadata } from "next";
import Link from "next/link";
import { PaginaLegal } from "@/components/PaginaLegal";
import { SITIO } from "@/lib/sitio";

export const metadata: Metadata = {
  title: "Política de seguridad",
  description:
    "Qué datos pide Talks Portuarios, para qué los usa y cómo se protege el sitio y el panel de administración.",
  alternates: { canonical: "/politica-de-seguridad" },
  openGraph: { url: "/politica-de-seguridad" },
};

export default function PaginaPoliticaSeguridad() {
  return (
    <PaginaLegal titulo="Política de seguridad" actualizado="7 de diciembre de 2026">
      <p>
        Talks Portuarios es una comunidad del sector marítimo-portuario con sede en el {SITIO.ciudad}, Perú.
        Esta página explica qué datos se recogen en {SITIO.url.replace("https://", "")} y cómo se cuida el sitio.
      </p>

      <h2>Qué datos pedimos</h2>
      <p>
        El sitio público no tiene registro ni cuenta. El único formulario es el de{" "}
        <Link href="/contacto">Contacto</Link>. Pide motivo, nombre, correo y mensaje. El teléfono y la
        empresa son opcionales. Esos datos se guardan para responder la consulta.
      </p>
      <p>
        No pedimos documentos de identidad, datos bancarios ni claves. La inscripción a un evento, cuando
        existe, se hace por el enlace que publique ese evento (por ejemplo WhatsApp), no dentro de esta web.
      </p>

      <h2>Para qué se usan</h2>
      <p>
        El equipo de Talks Portuarios usa el mensaje para contestar: una duda de la comunidad, un evento o
        una propuesta de alianza. No vendemos esos datos ni los cedemos para publicidad de terceros.
      </p>
      <p>
        Si el aviso por correo está activo, una copia del mensaje llega al buzón de la comunidad. En el panel
        solo entran las personas con cuenta de administración.
      </p>

      <h2>Cuánto tiempo se conservan</h2>
      <p>
        La consulta se conserva mientras haga falta para responder y para el historial de la comunidad. Puedes
        pedir que la borremos escribiendo a <Link href="/contacto">Contacto</Link> o por WhatsApp al{" "}
        {SITIO.telefono}.
      </p>

      <h2>Qué guarda el navegador</h2>
      <ul>
        <li>El tema claro u oscuro, si lo cambias con el botón de la barra. Queda en tu navegador, no en nuestro servidor.</li>
        <li>
          Una marca de la pestaña para no contar dos veces la misma visita a un Talk, a una noticia o al
          sitio. No identifica a la persona. Del país de la conexión solo guardamos el nombre del país,
          para ver desde dónde se abre la web. No guardamos la dirección.
        </li>
      </ul>
      <p>
        Google Analytics mide qué páginas se abren. Guarda una cookie en el navegador y envía esa visita a
        Google: la página, el dispositivo y una ubicación aproximada. Sirve para saber qué se lee. No la
        usamos para publicidad ni la vendemos. Quien entra al panel sí recibe otra cookie, de sesión, solo
        para mantener su acceso. El público no la recibe.
      </p>

      <h2>Videos y enlaces de otros</h2>
      <p>
        Los Talks no se alojan aquí: al reproducirlos, el video carga desde YouTube. WhatsApp, LinkedIn,
        YouTube y las webs de los aliados tienen sus propias condiciones cuando sales de este sitio.
      </p>

      <h2>Cómo se protege el sitio</h2>
      <p>
        El panel exige correo y contraseña. No hay alta pública. En producción el sitio se sirve por HTTPS.
        El formulario de contacto rechaza envíos automáticos vacíos.
      </p>
      <p>
        Si notas un uso indebido de tus datos o un problema de seguridad, escríbenos por{" "}
        <Link href="/contacto">Contacto</Link>. El uso del sitio también se rige por los{" "}
        <Link href="/terminos">términos y condiciones</Link>.
      </p>
    </PaginaLegal>
  );
}
