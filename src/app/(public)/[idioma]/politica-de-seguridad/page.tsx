import type { Metadata } from "next";
import Link from "next/link";
import { PaginaLegal } from "@/components/PaginaLegal";
import { ui } from "@/i18n/interfaz";
import { idiomaDe, ruta, type ParamsIdioma } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/politica-de-seguridad", t.politica, t.descripcionPolitica);
}

export default async function PaginaPoliticaSeguridad({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const contacto = ruta(idioma, "/contacto");
  const terminos = ruta(idioma, "/terminos");
  const sitio = SITIO.url.replace("https://", "");

  return (
    <PaginaLegal titulo={t.politica} vigente={t.vigentePolitica}>
      {idioma === "en" ? (
        <>
          <p>
            Talks Portuarios is a maritime and port community based in {SITIO.ciudad}, Peru. This page explains
            what data is collected on {sitio} and how the site is looked after.
          </p>
          <h2>What data we ask for</h2>
          <p>
            The public site has no registration and no account. The only form is <Link href={contacto}>Contact</Link>.
            It asks for a subject, name, email and message. Phone and company are optional. Those details are kept
            so we can reply.
          </p>
          <p>
            We do not ask for identity documents, bank details or passwords. Signing up for an event, when there
            is one, happens through the link that event publishes (for example WhatsApp), not inside this website.
          </p>
          <h2>What it is used for</h2>
          <p>
            The Talks Portuarios team uses the message to reply: a question from the community, an event or a
            partnership proposal. We do not sell that data or pass it on for third-party advertising.
          </p>
          <p>
            If the email notice is on, a copy of the message reaches the community inbox. Only people with an
            admin account enter the panel.
          </p>
          <h2>How long it is kept</h2>
          <p>
            The message is kept while it is needed to reply and for the community’s record. You can ask us to
            delete it by writing through <Link href={contacto}>Contact</Link> or on WhatsApp at {SITIO.telefono}.
          </p>
          <h2>What the browser stores</h2>
          <ul>
            <li>The light or dark theme, if you change it with the button in the bar. It stays in your browser, not on our server.</li>
            <li>
              A mark in the tab so the same visit to the site, the same page, the same Talk or the same story is
              not counted twice. It does not identify the person. From the connection’s country we only keep the
              country name. We do not keep the address.
            </li>
          </ul>
          <p>
            Google Analytics measures which pages are opened. It stores a cookie in the browser and sends that
            visit to Google: the page, the device and an approximate location. It is used to see what is read. We
            do not use it for advertising and we do not sell it. Someone who enters the panel does receive another
            cookie, for the session, only to keep their access. The public does not receive it.
          </p>
          <h2>Videos and links from others</h2>
          <p>
            Talks are not hosted here: when you play one, the video loads from YouTube. WhatsApp, LinkedIn,
            YouTube and the partners’ websites have their own terms once you leave this site.
          </p>
          <h2>How the site is protected</h2>
          <p>
            The panel requires an email and a password. There is no public sign-up. In production the site is
            served over HTTPS. The contact form rejects empty automated submissions.
          </p>
          <p>
            If you notice misuse of your data or a security problem, write to us through <Link href={contacto}>Contact</Link>.
            Use of the site is also governed by the <Link href={terminos}>terms and conditions</Link>.
          </p>
        </>
      ) : (
        <>
          <p>
            Talks Portuarios es una comunidad del sector marítimo-portuario con sede en el {SITIO.ciudad}, Perú.
            Esta página explica qué datos se recogen en {sitio} y cómo se cuida el sitio.
          </p>
          <h2>Qué datos pedimos</h2>
          <p>
            El sitio público no tiene registro ni cuenta. El único formulario es el de{" "}
            <Link href={contacto}>Contacto</Link>. Pide motivo, nombre, correo y mensaje. El teléfono y la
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
            pedir que la borremos escribiendo a <Link href={contacto}>Contacto</Link> o por WhatsApp al{" "}
            {SITIO.telefono}.
          </p>
          <h2>Qué guarda el navegador</h2>
          <ul>
            <li>El tema claro u oscuro, si lo cambias con el botón de la barra. Queda en tu navegador, no en nuestro servidor.</li>
            <li>
              Una marca de la pestaña para no contar dos veces la misma visita al sitio, ni la misma página,
              ni el mismo Talk o la misma noticia. No identifica a la persona. Del país de la conexión solo
              guardamos el nombre del país. No guardamos la dirección.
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
            <Link href={contacto}>Contacto</Link>. El uso del sitio también se rige por los{" "}
            <Link href={terminos}>términos y condiciones</Link>.
          </p>
        </>
      )}
    </PaginaLegal>
  );
}
