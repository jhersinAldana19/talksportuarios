import Link from "next/link";
import { ui } from "@/i18n/interfaz";
import { ruta, type Idioma } from "@/lib/idioma";
import { SITIO } from "@/lib/sitio";
import { Logo } from "./Logo";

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
        .pie-nota { max-width: 22rem; margin-top: 1.1rem; line-height: 1.65; }
        .pie-legal { padding: 1.35rem 1.25rem; }
        @media (min-width: 640px) {
          .pie { grid-template-columns: repeat(3, minmax(0, 1fr)); }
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
            <li><Link href={ruta(idioma, "/noticias")} className="hover:text-white">{t.noticias}</Link></li>
            <li><Link href={ruta(idioma, "/eventos")} className="hover:text-white">{t.eventos}</Link></li>
            <li><Link href={ruta(idioma, "/aliados")} className="hover:text-white">{t.aliados}</Link></li>
            <li><Link href={ruta(idioma, "/contacto")} className="hover:text-white">{t.contacto}</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-medium text-white">{t.siguenos}</h2>
          <ul className="text-sm">
            <li><a href={youtubeUrl} target="_blank" rel="noopener" className="hover:text-white">YouTube</a></li>
            <li><a href={linkedinUrl} target="_blank" rel="noopener" className="hover:text-white">LinkedIn</a></li>
            <li><a href={whatsappUrl} target="_blank" rel="noopener" className="hover:text-white">WhatsApp</a></li>
          </ul>
        </div>
      </div>
      <div className="pie-legal border-t border-white/10 text-center text-xs text-white/50">
        <p>© {SITIO.nombre}.</p>
        <nav aria-label={t.legal} className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
          <Link href={ruta(idioma, "/terminos")} className="hover:text-white">
            {t.terminos}
          </Link>
          <Link href={ruta(idioma, "/politica-de-seguridad")} className="hover:text-white">
            {t.politica}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
