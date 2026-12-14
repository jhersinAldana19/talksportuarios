import Link from "next/link";
import { ui } from "@/i18n/interfaz";
import { ruta, type Idioma } from "@/lib/idioma";
import { SITIO } from "@/lib/sitio";
import { Logo } from "./Logo";
import { IconoWhatsapp } from "./WhatsAppFlotante";

export function Footer({
  idioma,
  logoContrasteUrl = null,
  youtubeUrl,
  linkedinUrl,
  whatsappUrl,
}: {
  idioma: Idioma;
  logoContrasteUrl?: string | null;
  youtubeUrl: string;
  linkedinUrl: string;
  whatsappUrl: string;
}) {
  const t = ui(idioma);
  return (
    <footer className="mt-auto bg-marino-oscuro text-white/80 dark:border-t dark:border-borde dark:bg-black/30">
      <style>{`
        .pie {
          display: grid;
          gap: 2.75rem 4.5rem;
          padding: 4.5rem 1.25rem 3.5rem;
        }
        .pie h2 { margin-bottom: 1.35rem; }
        .pie ul { display: flex; flex-direction: column; gap: 0.9rem; }
        .pie-red {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
        }
        .pie-red svg { width: 1.05rem; height: 1.05rem; flex: none; }
        .pie-nota { max-width: 22rem; margin-top: 1.1rem; line-height: 1.65; }
        .pie-legal { padding: 1.35rem 1.25rem; }
        @media (min-width: 640px) {
          .pie { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (min-width: 960px) {
          .pie { grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(0, 1fr)); }
        }
      `}</style>
      <div className="pie mx-auto max-w-6xl">
        <div>
          <Logo claro logoContrasteUrl={logoContrasteUrl} />
          <p className="pie-nota text-sm">{t.lema}.</p>
          <p className="pie-nota text-sm text-white/60">{t.portalDesde(SITIO.fundacion, SITIO.ciudad)}</p>
        </div>

        <nav aria-label={t.secciones}>
          <h2 className="text-sm font-medium text-white">{t.secciones}</h2>
          <ul className="text-sm">
            <li><Link href={ruta(idioma, "/talks")} className="hover:text-white">{t.talks}</Link></li>
            <li><Link href={ruta(idioma, "/voces")} className="hover:text-white">{t.voces}</Link></li>
            <li><Link href={ruta(idioma, "/noticias")} className="hover:text-white">{t.noticias}</Link></li>
            <li><Link href={ruta(idioma, "/eventos")} className="hover:text-white">{t.eventos}</Link></li>
            <li><Link href={ruta(idioma, "/formacion")} className="hover:text-white">{t.formacion}</Link></li>
            <li><Link href={ruta(idioma, "/aliados")} className="hover:text-white">{t.aliados}</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-medium text-white">{t.siguenos}</h2>
          <ul className="text-sm">
            <li>
              <Link href={ruta(idioma, "/contacto")} className="pie-red hover:text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 6.5h16v11H4z" />
                  <path d="M4 7l8 6 8-6" />
                </svg>
                {t.contacto}
              </Link>
            </li>
            <li>
              <a href={youtubeUrl} target="_blank" rel="noopener" className="pie-red hover:text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3.5" y="6.5" width="17" height="11" rx="2.5" />
                  <path d="M11 10.2v3.6l3-1.8-3-1.8z" fill="currentColor" stroke="none" />
                </svg>
                YouTube
              </a>
            </li>
            <li>
              <a href={linkedinUrl} target="_blank" rel="noopener" className="pie-red hover:text-white">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.5 9.2H3.7V20h2.8V9.2zM5.1 3.8a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3zM20.3 20h-2.8v-5.6c0-1.6-.6-2.5-1.8-2.5-1.1 0-1.8.8-1.8 2.5V20H11V9.2h2.7v1.5c.5-.8 1.5-1.8 3.3-1.8 2.3 0 3.3 1.5 3.3 4.5V20z" />
                </svg>
                LinkedIn
              </a>
            </li>
            <li>
              <a href={whatsappUrl} target="_blank" rel="noopener" className="pie-red hover:text-white">
                <IconoWhatsapp className="h-[1.05rem] w-[1.05rem]" />
                WhatsApp
              </a>
            </li>
          </ul>
        </div>

        <nav aria-label={t.legal}>
          <h2 className="text-sm font-medium text-white">{t.legal}</h2>
          <ul className="text-sm">
            <li><Link href={ruta(idioma, "/terminos")} className="hover:text-white">{t.terminos}</Link></li>
            <li><Link href={ruta(idioma, "/politica-de-seguridad")} className="hover:text-white">{t.politica}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="pie-legal border-t border-white/10 text-center text-xs text-white/50">
        <p>© {SITIO.nombre}.</p>
      </div>
    </footer>
  );
}
