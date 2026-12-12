import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppFlotante } from "@/components/WhatsAppFlotante";
import { ui } from "@/i18n/interfaz";
import { idiomaDe, type ParamsIdioma } from "@/lib/idioma";
import { SITIO } from "@/lib/sitio";
import { obtenerContacto, obtenerMarca } from "@/services/configuracion";

export function generateStaticParams() {
  return [{ idioma: "es" }, { idioma: "en" }];
}

// El idioma sale de la URL. La página espera ese dato y se prerenderiza completa;
// no hace falta un cascarón instantáneo vacío.
export const instant = false;

export default async function LayoutIdioma({ children, params }: ParamsIdioma & { children: React.ReactNode }) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const [marca, contacto] = await Promise.all([obtenerMarca(), obtenerContacto()]);
  const lang = idioma === "en" ? "en" : "es-PE";

  const organizacion = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITIO.nombre,
    alternateName: t.heroPortal,
    url: SITIO.url,
    slogan: t.lema,
    description: t.descripcionSitio,
    foundingDate: SITIO.fundacion,
    founder: { "@type": "Person", name: SITIO.fundadora },
    telephone: contacto.whatsappNumero,
    address: { "@type": "PostalAddress", addressLocality: SITIO.ciudad, addressCountry: SITIO.pais },
    sameAs: [contacto.youtubeUrl, contacto.linkedinUrl],
    inLanguage: lang,
  };

  return (
    <div lang={lang}>
      <JsonLd datos={organizacion} />
      <a href="#contenido" className="salto-contenido">
        {t.saltar}
      </a>
      <Header
        idioma={idioma}
        logoContrasteUrl={marca.logoContrasteUrl}
        youtubeUrl={contacto.youtubeUrl}
        linkedinUrl={contacto.linkedinUrl}
        whatsappUrl={contacto.whatsappUrl}
      />
      <main id="contenido" className="sitio flex flex-1 flex-col bg-superficie">
        <style>{`
          .salto-contenido {
            position: absolute;
            left: 0.75rem;
            top: 0.75rem;
            z-index: 50;
            transform: translateY(-150%);
            background: var(--color-claro);
            color: var(--color-marino);
            padding: 0.55rem 0.9rem;
            font-size: 0.875rem;
            font-weight: 500;
            line-height: 1.25;
            text-decoration: none;
          }
          .salto-contenido:focus {
            position: fixed;
            transform: none;
            outline: 2px solid var(--color-magenta);
            outline-offset: 3px;
          }
          .sitio { --titulo: #1a1a1a; max-width: 100%; overflow-x: clip; }
          .dark .sitio { --titulo: var(--brand-terciario); }
          .sitio .enlace { color: var(--color-magenta); }
          .sitio .enlace:hover { color: var(--color-magenta-oscuro); }
        `}</style>
        {children}
      </main>
      <Footer
        idioma={idioma}
        logoContrasteUrl={marca.logoContrasteUrl}
        youtubeUrl={contacto.youtubeUrl}
        linkedinUrl={contacto.linkedinUrl}
        whatsappUrl={contacto.whatsappUrl}
      />
      <WhatsAppFlotante href={contacto.whatsappUrl} etiqueta={t.whatsapp} />
    </div>
  );
}
