import type { Metadata } from "next";
import { FormularioContacto } from "@/components/FormularioContacto";
import { JsonLd } from "@/components/JsonLd";
import { SITIO } from "@/lib/sitio";
import { obtenerContacto } from "@/services/configuracion";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Escríbele a Talks Portuarios: comunidad, eventos o una alianza. También puedes escribir por WhatsApp.",
  alternates: { canonical: "/contacto" },
  openGraph: { url: "/contacto" },
};

export default async function PaginaContacto() {
  const contacto = await obtenerContacto();
  const telefono = contacto.whatsappNumero.replace(/\s/g, "");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contacto",
          url: `${SITIO.url}/contacto`,
          mainEntity: {
            "@type": "Organization",
            name: SITIO.nombre,
            telephone: contacto.whatsappNumero,
            address: {
              "@type": "PostalAddress",
              addressLocality: SITIO.ciudad,
              addressCountry: SITIO.pais,
            },
          },
        }}
      />
      <header className="max-w-2xl">
        <h1 className="text-2xl font-light text-titulo sm:text-3xl">Contacto</h1>
        <p className="mt-3 text-texto/80">
          Escríbenos si quieres sumarte a la comunidad, preguntar por un evento o conversar una alianza.
        </p>
      </header>

      <div className="contacto-pagina mt-10">
        <style>{`
          .contacto-pagina {
            display: grid;
            gap: 2.5rem;
          }
          .contacto-datos { display: flex; flex-direction: column; gap: 1.35rem; }
          .contacto-datos h2 {
            margin: 0;
            font-size: 0.8125rem;
            font-weight: 500;
            color: #656565;
          }
          .contacto-datos a, .contacto-datos p {
            margin: 0.2rem 0 0;
            color: var(--titulo);
            font-weight: 500;
            text-decoration: none;
          }
          .contacto-datos a:hover { color: var(--color-magenta); }
          @media (min-width: 860px) {
            .contacto-pagina { grid-template-columns: 16rem 1fr; gap: 4rem; align-items: start; }
          }
        `}</style>
        <aside className="contacto-datos">
          <div>
            <h2>Teléfono</h2>
            <a href={`tel:${telefono}`}>{contacto.whatsappNumero}</a>
          </div>
          <div>
            <h2>WhatsApp</h2>
            <a href={contacto.whatsappUrl} target="_blank" rel="noopener">
              Escribir por WhatsApp
            </a>
          </div>
          <div>
            <h2>Sede</h2>
            <p>
              {SITIO.ciudad}, Perú
            </p>
          </div>
        </aside>
        <FormularioContacto />
      </div>
    </div>
  );
}
