import type { Metadata } from "next";
import { FormularioContacto } from "@/components/FormularioContacto";
import { JsonLd } from "@/components/JsonLd";
import { ui } from "@/i18n/interfaz";
import { idiomaDe, ruta, type ParamsIdioma } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import { obtenerContacto } from "@/services/configuracion";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/contacto", t.contacto, t.descripcionContacto);
}

export default async function PaginaContacto({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const contacto = await obtenerContacto();
  const telefono = contacto.whatsappNumero.replace(/\s/g, "");

  return (
    <div className="contacto-fondo flex-1">
      <JsonLd
        datos={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: t.contacto,
          url: `${SITIO.url}${ruta(idioma, "/contacto")}`,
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
      <div className="contacto-cuerpo">
        <style>{`
          .contacto-fondo { background: var(--fondo); min-height: 100%; }
          .contacto-cuerpo {
            max-width: 68rem;
            margin: 0 auto;
            padding: 2rem 1.25rem 3rem;
          }
          .contacto-cuerpo h1 {
            margin: 0;
            font-size: 1.5rem;
            font-weight: 300;
            color: var(--titulo);
          }
          .contacto-pagina {
            display: grid;
            gap: 1.75rem;
            margin-top: 0.85rem;
            align-items: start;
          }
          .contacto-ficha {
            background: var(--superficie);
            border: 1px solid var(--borde);
            border-radius: 3px;
            padding: 1.5rem 1.5rem 1.6rem;
            max-width: 42rem;
          }
          .contacto-ficha h2 {
            margin: 0;
            font-size: 1.375rem;
            font-weight: 600;
            line-height: 1.2;
            color: var(--titulo);
          }
          .contacto-ficha .bajada {
            margin: 0.4rem 0 1.25rem;
            max-width: 28rem;
            font-size: 0.875rem;
            line-height: 1.5;
            color: color-mix(in srgb, var(--texto) 62%, transparent);
          }
          .contacto-datos { display: flex; flex-direction: column; gap: 1.15rem; }
          .contacto-dato { display: flex; align-items: flex-start; gap: 0.7rem; }
          .contacto-dato svg {
            width: 1.2rem;
            height: 1.2rem;
            margin-top: 0.15rem;
            flex: none;
            color: var(--titulo);
          }
          .contacto-dato h2 {
            margin: 0;
            font-size: 0.8125rem;
            font-weight: 500;
            color: color-mix(in srgb, var(--texto) 62%, transparent);
          }
          .contacto-dato a, .contacto-dato p {
            margin: 0.15rem 0 0;
            color: var(--titulo);
            font-size: 0.875rem;
            font-weight: 500;
            line-height: 1.35;
            text-decoration: none;
          }
          .contacto-dato a:hover { color: var(--color-magenta); }
          @media (min-width: 640px) {
            .contacto-cuerpo h1 { font-size: 2.25rem; }
          }
          @media (min-width: 860px) {
            .contacto-pagina {
              grid-template-columns: minmax(0, 42rem) 15rem;
              gap: 3.5rem;
            }
            .contacto-datos { order: 0; padding-top: 0.35rem; }
          }
        `}</style>
        <h1>{t.contacto}</h1>
        <div className="contacto-pagina">
          <section className="contacto-ficha" aria-labelledby="escribenos">
            <h2 id="escribenos">{t.escribenos}</h2>
            <p className="bajada">{t.contactoBajada}</p>
            <FormularioContacto idioma={idioma} />
          </section>
          <aside className="contacto-datos">
            <div className="contacto-dato">
              <IconoTelefono />
              <div>
                <h2>{t.telefono}</h2>
                <a href={`tel:${telefono}`}>{contacto.whatsappNumero}</a>
              </div>
            </div>
            <div className="contacto-dato">
              <IconoMensaje />
              <div>
                <h2>WhatsApp</h2>
                <a href={contacto.whatsappUrl} target="_blank" rel="noopener">
                  {t.escribirWhatsapp}
                </a>
              </div>
            </div>
            <div className="contacto-dato">
              <IconoSede />
              <div>
                <h2>{t.sede}</h2>
                <p>{t.sedeLinea}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function IconoTelefono() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        d="M8.2 4.8h2l1 2.5-1.5 1a11 11 0 0 0 4.9 4.9l1-1.5 2.5 1v2a1.4 1.4 0 0 1-1.5 1.4A12.6 12.6 0 0 1 6.8 6.3a1.4 1.4 0 0 1 1.4-1.5Z"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconoMensaje() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        d="M6.5 17.2 5 19.4V7.4A2.4 2.4 0 0 1 7.4 5h9.2A2.4 2.4 0 0 1 19 7.4v6.2a2.4 2.4 0 0 1-2.4 2.4H6.5Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconoSede() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 20.5s5.5-4.8 5.5-9.2a5.5 5.5 0 1 0-11 0c0 4.4 5.5 9.2 5.5 9.2Z" strokeLinejoin="round" />
      <circle cx="12" cy="11.2" r="1.7" />
    </svg>
  );
}
