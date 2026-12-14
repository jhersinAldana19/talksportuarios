"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ui } from "@/i18n/interfaz";
import { ruta as rutaDe, sinPrefijo, type Idioma } from "@/lib/idioma";
import { BotonTema } from "./BotonTema";
import { Logo } from "./Logo";
import { IconoWhatsapp } from "./WhatsAppFlotante";

function rutaActiva(href: string, ruta: string) {
  if (href === "/") return ruta === "/";
  return ruta === href || ruta.startsWith(`${href}/`);
}

// Menú móvil con <details>: funciona sin JavaScript.
export function Header({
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
  const ruta = usePathname();
  const base = sinPrefijo(ruta);
  const menu = useRef<HTMLDetailsElement>(null);
  const secciones = [
    { href: "/", texto: t.inicio },
    { href: "/talks", texto: t.talks },
    { href: "/voces", texto: t.voces },
    { href: "/noticias", texto: t.noticias },
    { href: "/eventos", texto: t.eventos },
    { href: "/formacion", texto: t.formacion },
    { href: "/aliados", texto: t.aliados },
  ];

  function cerrarMenu() {
    if (menu.current) menu.current.open = false;
  }

  useEffect(() => {
    cerrarMenu();
  }, [ruta]);

  useEffect(() => {
    document.documentElement.lang = idioma === "en" ? "en" : "es-PE";
  }, [idioma]);

  return (
    <header className="cabecera sticky top-0 z-40 bg-marino text-claro">
      <style>{`
        .cabecera {
          border-bottom: 1px solid rgb(254 253 253 / 0.15);
        }
        .cabecera a:focus-visible,
        .cabecera summary:focus-visible,
        .cabecera button:focus-visible {
          outline: 2px solid var(--color-claro);
          outline-offset: 3px;
        }
        .cabecera-barra {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin: 0 auto;
          max-width: 72rem;
          min-height: 88px;
          padding: 20px;
        }
        .cabecera-marca {
          display: flex;
          align-items: center;
          align-self: center;
          flex: none;
        }
        .cabecera-marca img {
          height: 48px;
          width: auto;
        }
        .cabecera-acciones {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          min-width: 0;
        }
        .cabecera-nav {
          display: none;
        }
        .cabecera-nav ul {
          display: flex;
          align-items: center;
          gap: 0;
          height: auto;
        }
        .cabecera-nav a {
          display: flex;
          align-items: center;
          height: auto;
          padding: 0.35rem 0.7rem;
          color: rgb(255 255 255 / 0.72);
          font-family: var(--font-roboto), sans-serif;
          font-style: normal;
          font-weight: 500;
          font-size: 15px;
          line-height: 1.25;
          letter-spacing: 0;
          text-transform: none;
          white-space: nowrap;
          transition: color 0.15s ease;
        }
        .cabecera-nav a:hover,
        .cabecera-nav a[aria-current="page"] { color: var(--color-claro); }
        .cabecera-util { display: none; }
        .cabecera-cta {
          display: none;
          flex: none;
          white-space: nowrap;
        }
        .cabecera-unete { gap: 0.45rem; }
        .cabecera-unete svg { width: 1.05rem; height: 1.05rem; flex: none; }
        .cabecera-panel {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          height: 2.5rem;
          padding: 0 0.2rem;
          color: #ffffff;
          font-size: 13px;
          font-weight: 500;
          line-height: 16px;
          text-decoration: none;
          white-space: nowrap;
        }
        .cabecera-panel svg { width: 1.35rem; height: 1.35rem; flex: none; }
        .cabecera-panel:hover { color: var(--color-magenta); }
        .cabecera-idioma { position: relative; display: flex; align-items: center; height: 2.5rem; }
        .cabecera-idioma-boton {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          height: 2.5rem;
          padding: 0 0.35rem;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #ffffff;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          line-height: 16px;
        }
        .cabecera-idioma-boton:hover,
        .cabecera-idioma-boton[aria-expanded="true"] { color: var(--color-magenta); }
        .cabecera-idioma-boton svg { width: 1.15rem; height: 1.15rem; }
        .cabecera-idioma-lista {
          position: absolute;
          top: calc(100% + 0.35rem);
          right: 0;
          z-index: 50;
          min-width: 9.5rem;
          margin: 0;
          padding: 0.35rem;
          list-style: none;
          background: var(--superficie);
          border: 1px solid var(--borde);
          border-radius: 8px;
        }
        .cabecera-idioma-lista a {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.45rem 0.65rem;
          border-radius: 4px;
          color: var(--titulo);
          font-size: 13px;
          font-weight: 500;
          line-height: 16px;
          text-decoration: none;
        }
        .cabecera-idioma-lista a:hover { background: var(--suave); }
        .cabecera-idioma-lista a[aria-current="true"] { background: var(--suave); }
        .cabecera-idioma-lista a:focus-visible {
          outline: 2px solid var(--color-marino);
          outline-offset: 2px;
        }
        .cabecera-movil {
          position: absolute;
          left: 0;
          right: 0;
          top: 100%;
          z-index: 40;
          min-height: calc(100dvh - 88px);
          max-height: calc(100dvh - 88px);
          overflow-y: auto;
          padding: 2.25rem 1.5rem 1.75rem;
          background: var(--color-marino);
        }
        .cabecera-movil-lista,
        .cabecera-movil-iconos,
        .cabecera-movil-idiomas {
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .cabecera-movil-lista {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.85rem;
        }
        .cabecera-movil-enlace {
          display: block;
          padding: 0.15rem 0.75rem;
          color: var(--color-claro);
          font-family: var(--font-roboto), sans-serif;
          font-size: 15px;
          font-weight: 500;
          line-height: 1.25;
          letter-spacing: 0.08em;
          text-align: center;
          text-decoration: none;
          text-transform: uppercase;
        }
        .cabecera-movil-enlace:hover,
        .cabecera-movil-enlace[aria-current="page"] { color: var(--color-magenta); }
        .cabecera-movil-iconos {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          margin-top: 1.75rem;
        }
        .cabecera-movil-icono {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2.5rem;
          height: 2.5rem;
          color: var(--color-claro);
          text-decoration: none;
        }
        .cabecera-movil-icono svg { width: 1.25rem; height: 1.25rem; }
        .cabecera-movil-icono:hover { color: var(--color-magenta); }
        .cabecera-movil-idiomas {
          display: flex;
          justify-content: center;
          margin-top: 1.35rem;
          padding-top: 1.25rem;
          border-top: 1px solid rgb(254 253 253 / 0.15);
        }
        .cabecera-movil-idiomas ul {
          display: flex;
          gap: 0.15rem;
          margin: 0;
          padding: 0.2rem;
          list-style: none;
          border: 1px solid rgb(254 253 253 / 0.22);
          border-radius: 999px;
        }
        .cabecera-movil-idiomas a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 2.6rem;
          padding: 0.4rem 0.7rem;
          border-radius: 999px;
          color: var(--color-claro);
          font-size: 13px;
          font-weight: 500;
          line-height: 16px;
          letter-spacing: 0.04em;
          text-decoration: none;
        }
        .cabecera-movil-idiomas a[aria-current="true"] {
          background: var(--color-magenta);
          color: var(--color-claro);
        }
        .cabecera-movil-cta {
          display: flex;
          justify-content: center;
          margin-top: 1.5rem;
        }
        @media (min-width: 1024px) {
          .cabecera-barra { min-height: 4.75rem; padding: 0 1rem; }
          .cabecera-acciones {
            align-items: center;
            gap: 1.15rem;
          }
          .cabecera-nav { display: block; height: auto; }
          .cabecera-util { display: flex; align-items: center; gap: 1rem; padding-bottom: 0; }
          .cabecera-cta { display: inline-flex; }
          .cabecera-hamburguesa { display: none; }
        }
        @media (min-width: 1024px) and (max-width: 1400px) {
          .cabecera-barra { gap: 0.65rem; }
          .cabecera-acciones { gap: 0.6rem; }
          .cabecera-nav a { padding-inline: 0.4rem; }
          .cabecera-util { gap: 0.5rem; }
          .cabecera-panel-texto { display: none; }
        }
      `}</style>
      <div className="cabecera-barra">
        <Link href={rutaDe(idioma, "/")} aria-label={t.logoInicio} className="cabecera-marca">
          <Logo claro logoContrasteUrl={logoContrasteUrl} />
        </Link>

        <div className="cabecera-acciones">
          <nav aria-label={t.menuPrincipal} className="cabecera-nav">
            <ul>
              {secciones.map((e) => {
                const activa = rutaActiva(e.href, base);
                return (
                  <li key={e.href}>
                    <Link href={rutaDe(idioma, e.href)} aria-current={activa ? "page" : undefined}>
                      {e.texto}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="cabecera-util">
            <SelectorIdioma idioma={idioma} base={base} etiqueta={t.idioma} />
            <Link href="/admin" className="cabecera-panel" aria-label={t.panel}>
              <IconoPersona />
              <span className="cabecera-panel-texto">{t.panel}</span>
            </Link>
            <BotonTema sobreOscuro />
          </div>

          <a href={whatsappUrl} target="_blank" rel="noopener" className="boton cabecera-cta cabecera-unete">
            <span>{t.unete}</span>
            <IconoWhatsapp />
          </a>

          <details ref={menu} className="group cabecera-hamburguesa self-center">
            <summary
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden"
              aria-label={t.abrirMenu}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path className="group-open:hidden" d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                <path className="hidden group-open:block" d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </summary>
            <nav aria-label={t.menuMovil} className="cabecera-movil hidden group-open:block">
              <ul className="cabecera-movil-lista">
                {secciones.map((e) => {
                  const activa = rutaActiva(e.href, base);
                  return (
                    <li key={e.href}>
                      <Link
                        href={rutaDe(idioma, e.href)}
                        aria-current={activa ? "page" : undefined}
                        onClick={cerrarMenu}
                        className="cabecera-movil-enlace"
                      >
                        {e.texto}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <ul className="cabecera-movil-iconos">
                <li>
                  <Link href="/admin" aria-label={t.panel} className="cabecera-movil-icono" onClick={cerrarMenu}>
                    <IconoPersona />
                  </Link>
                </li>
                <li>
                  <a href={youtubeUrl} target="_blank" rel="noopener" aria-label="YouTube" className="cabecera-movil-icono" onClick={cerrarMenu}>
                    <IconoYoutube />
                  </a>
                </li>
                <li>
                  <a href={whatsappUrl} target="_blank" rel="noopener" aria-label="WhatsApp" className="cabecera-movil-icono" onClick={cerrarMenu}>
                    <IconoWhatsapp className="h-5 w-5" />
                  </a>
                </li>
                <li>
                  <a href={linkedinUrl} target="_blank" rel="noopener" aria-label="LinkedIn" className="cabecera-movil-icono" onClick={cerrarMenu}>
                    <IconoLinkedin />
                  </a>
                </li>
                <li>
                  <BotonTema sobreOscuro />
                </li>
              </ul>
              <div className="cabecera-movil-idiomas">
                <ul>
                  <li>
                    <Link href={rutaDe("es", base)} hrefLang="es" lang="es" onClick={cerrarMenu} aria-current={idioma === "es" ? "true" : undefined}>
                      ES
                    </Link>
                  </li>
                  <li>
                    <Link href={rutaDe("en", base)} hrefLang="en" lang="en" onClick={cerrarMenu} aria-current={idioma === "en" ? "true" : undefined}>
                      EN
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="cabecera-movil-cta">
                <a href={whatsappUrl} target="_blank" rel="noopener" onClick={cerrarMenu} className="boton cabecera-unete">
                  <span>{t.unete}</span>
                  <IconoWhatsapp />
                </a>
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

function IconoPersona() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="10" r="2.35" />
      <path d="M8.15 16.7v-.3a2.55 2.55 0 0 1 2.55-2.55h2.6a2.55 2.55 0 0 1 2.55 2.55v.3" strokeLinecap="round" />
    </svg>
  );
}

function IconoYoutube() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="6.5" width="17" height="11" rx="2.5" />
      <path d="M11 10.2v3.6l3-1.8-3-1.8z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconoLinkedin() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.5 9.2H3.7V20h2.8V9.2zM5.1 3.8a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3zM20.3 20h-2.8v-5.6c0-1.6-.6-2.5-1.8-2.5-1.1 0-1.8.8-1.8 2.5V20H11V9.2h2.7v1.5c.5-.8 1.5-1.8 3.3-1.8 2.3 0 3.3 1.5 3.3 4.5V20z" />
    </svg>
  );
}

const OPCIONES_IDIOMA = [
  { id: "es", texto: "Español" },
  { id: "en", texto: "English" },
] as const;

function SelectorIdioma({ idioma, base, etiqueta }: { idioma: Idioma; base: string; etiqueta: string }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAbierto(false);
  }, [base, idioma]);

  useEffect(() => {
    if (!abierto) return;
    function cerrar(evento: MouseEvent) {
      if (!caja.current?.contains(evento.target as Node)) setAbierto(false);
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAbierto(false);
    }
    document.addEventListener("mousedown", cerrar);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", cerrar);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const actual = OPCIONES_IDIOMA.find((opcion) => opcion.id === idioma) ?? OPCIONES_IDIOMA[0];

  return (
    <div className="cabecera-idioma" ref={caja}>
      <button
        type="button"
        className="cabecera-idioma-boton"
        aria-label={`${etiqueta}: ${actual.texto}`}
        aria-expanded={abierto}
        aria-haspopup="menu"
        onClick={() => setAbierto((valor) => !valor)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" strokeLinecap="round" />
          <path d="M12 3c2.4 2.7 3.6 5.7 3.6 9s-1.2 6.3-3.6 9c-2.4-2.7-3.6-5.7-3.6-9s1.2-6.3 3.6-9z" />
        </svg>
        <span>{actual.id === "en" ? "EN" : "ES"}</span>
      </button>
      {abierto ? (
        <ul className="cabecera-idioma-lista" role="menu">
          {OPCIONES_IDIOMA.map((opcion) => (
            <li key={opcion.id} role="none">
              <Link
                role="menuitem"
                href={rutaDe(opcion.id, base)}
                hrefLang={opcion.id}
                lang={opcion.id}
                aria-current={idioma === opcion.id ? "true" : undefined}
                onClick={() => setAbierto(false)}
              >
                {opcion.texto}
                {idioma === opcion.id ? <span aria-hidden="true">✓</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

