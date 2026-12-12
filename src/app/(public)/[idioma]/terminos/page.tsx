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
  return metas(idioma, "/terminos", t.terminos, t.descripcionTerminos);
}

export default async function PaginaTerminos({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const contacto = ruta(idioma, "/contacto");
  const politica = ruta(idioma, "/politica-de-seguridad");
  const sitio = SITIO.url.replace("https://", "");

  return (
    <PaginaLegal titulo={t.terminos} vigente={t.vigenteTerminos}>
      {idioma === "en" ? (
        <>
          <p>
            These terms apply to the use of {sitio}, the site of Talks Portuarios, a community in the
            Peruvian maritime and port sector founded in {SITIO.fundacion}, based in {SITIO.ciudad}.
          </p>
          <h2>What the site is for</h2>
          <p>
            It publishes talks, news, events and partner profiles. The content is there to stay informed and
            follow the community. It is not legal, commercial or technical advice for a specific case.
          </p>
          <h2>Talks and news</h2>
          <p>
            Videos play from YouTube and stay on the Talks Portuarios channel. You may quote a Talk or a story
            with its title and its link. You may not republish the video, the transcript or the photos as your own.
          </p>
          <p>
            When a piece is paid or comes from a partner, it carries the label “Sponsored content”. That label
            is part of the piece and must stay visible when it is shared.
          </p>
          <h2>Events</h2>
          <p>
            An event may be in person or online and may have a limited number of places. Signing up on WhatsApp
            or through the event link follows that channel’s terms. A place is not confirmed inside this website.
          </p>
          <h2>Partners</h2>
          <p>
            Names and logos identify each organization. A link to their website does not mean Talks Portuarios
            is responsible for what that organization publishes or sells.
          </p>
          <h2>Contact form</h2>
          <p>
            The <Link href={contacto}>Contact</Link> form is for writing to the community: a question, an event
            or a partnership. It is not for mass advertising, impersonation or messages outside the sector. Data
            from that message is handled as described in the <Link href={politica}>security policy</Link>.
          </p>
          <h2>Accounts</h2>
          <p>
            There is no public registration. Panel accounts are only for the people who administer the site.
            Those people keep their password and do not share it.
          </p>
          <h2>Changes and applicable law</h2>
          <p>
            The site may correct a fact, remove a page or update these terms. The date above is the current
            version. Peruvian law applies. For a question about these terms, write through{" "}
            <Link href={contacto}>Contact</Link> or on WhatsApp at {SITIO.telefono}.
          </p>
        </>
      ) : (
        <>
          <p>
            Estas condiciones aplican al uso de {sitio}, el sitio de Talks Portuarios, comunidad del sector
            marítimo-portuario peruano fundada en {SITIO.fundacion}, con sede en el {SITIO.ciudad}.
          </p>
          <h2>Para qué es el sitio</h2>
          <p>
            Publica charlas, noticias, eventos y fichas de aliados. El contenido sirve para informarse y seguir a
            la comunidad. No es asesoría legal, comercial ni técnica para un caso concreto.
          </p>
          <h2>Talks y noticias</h2>
          <p>
            Los videos se reproducen desde YouTube y siguen en el canal de Talks Portuarios. Puedes citar un Talk
            o una nota con su título y su enlace. No puedes republicar el video, la transcripción ni las fotos
            como si fueran propios.
          </p>
          <p>
            Cuando un contenido es pagado o de un aliado, lleva la etiqueta «Contenido patrocinado». Esa etiqueta
            forma parte de la pieza y no se debe ocultar al compartirla.
          </p>
          <h2>Eventos</h2>
          <p>
            Un evento puede ser presencial o virtual y puede tener cupo. Inscribirse por WhatsApp o por el enlace
            del evento sigue las condiciones de ese canal. Confirmar un cupo no se hace dentro de esta web.
          </p>
          <h2>Aliados</h2>
          <p>
            Los nombres y logos identifican a cada organización. Un enlace a su web no significa que Talks
            Portuarios responda por lo que esa organización publique o venda.
          </p>
          <h2>Formulario de contacto</h2>
          <p>
            El formulario de <Link href={contacto}>Contacto</Link> es para escribir a la comunidad: una duda, un
            evento o una alianza. No se usa para publicidad masiva, suplantación ni mensajes ajenos al sector. Los
            datos de ese mensaje se tratan como dice la <Link href={politica}>política de seguridad</Link>.
          </p>
          <h2>Cuentas</h2>
          <p>
            No hay registro público. Las cuentas del panel son solo para quien administra el sitio. Esas personas
            cuidan su clave y no la comparten.
          </p>
          <h2>Cambios y ley aplicable</h2>
          <p>
            El sitio puede corregir un dato, retirar una página o actualizar estas condiciones. La fecha de arriba
            indica la versión vigente. Rige la ley peruana. Para una consulta sobre estas condiciones, escribe por{" "}
            <Link href={contacto}>Contacto</Link> o por WhatsApp al {SITIO.telefono}.
          </p>
        </>
      )}
    </PaginaLegal>
  );
}
