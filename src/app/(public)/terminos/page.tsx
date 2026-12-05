import type { Metadata } from "next";
import Link from "next/link";
import { PaginaLegal } from "@/components/PaginaLegal";
import { SITIO } from "@/lib/sitio";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description:
    "Condiciones de uso de talksportuarios.com: contenido, Talks, eventos, aliados y el formulario de contacto.",
  alternates: { canonical: "/terminos" },
  openGraph: { url: "/terminos" },
};

export default function PaginaTerminos() {
  return (
    <PaginaLegal titulo="Términos y condiciones" actualizado="5 de diciembre de 2026">
      <p>
        Estas condiciones aplican al uso de {SITIO.url.replace("https://", "")}, el sitio de Talks Portuarios,
        comunidad del sector marítimo-portuario peruano fundada en {SITIO.fundacion}, con sede en el{" "}
        {SITIO.ciudad}.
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
        El formulario de <Link href="/contacto">Contacto</Link> es para escribir a la comunidad: una duda, un
        evento o una alianza. No se usa para publicidad masiva, suplantación ni mensajes ajenos al sector. Los
        datos de ese mensaje se tratan como dice la <Link href="/politica-de-seguridad">política de seguridad</Link>.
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
        <Link href="/contacto">Contacto</Link> o por WhatsApp al {SITIO.telefono}.
      </p>
    </PaginaLegal>
  );
}
