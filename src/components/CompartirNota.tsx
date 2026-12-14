"use client";

import { useEffect, useState } from "react";

type Props = {
  url: string;
  titulo: string;
  compartir: string;
  copiarEnlace: string;
  enlaceCopiado: string;
  facebook: string;
  linkedin: string;
  x: string;
  whatsapp: string;
};

export function CompartirNota({
  url,
  titulo,
  compartir,
  copiarEnlace,
  enlaceCopiado,
  facebook,
  linkedin,
  x,
  whatsapp,
}: Props) {
  const [nativo, setNativo] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const destino = encodeURIComponent(url);
  const texto = encodeURIComponent(titulo);

  useEffect(() => {
    setNativo(typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!copiado) return;
    const id = window.setTimeout(() => setCopiado(false), 2000);
    return () => window.clearTimeout(id);
  }, [copiado]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopiado(true);
  }

  async function compartirNativo() {
    try {
      await navigator.share({ title: titulo, url });
    } catch {
      /* El visitante cerró la hoja nativa. */
    }
  }

  const redes = [
    { href: `https://www.facebook.com/sharer/sharer.php?u=${destino}`, etiqueta: facebook, icono: <IconoFacebook /> },
    { href: `https://www.linkedin.com/sharing/share-offsite/?url=${destino}`, etiqueta: linkedin, icono: <IconoLinkedin /> },
    { href: `https://x.com/intent/tweet?text=${texto}&url=${destino}`, etiqueta: x, icono: <IconoX /> },
    { href: `https://wa.me/?text=${texto}%20${destino}`, etiqueta: whatsapp, icono: <IconoWhatsapp /> },
  ];

  return (
    <div className="nota-compartir">
      <style>{`
        .nota-compartir {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.15rem;
          margin-top: 1.15rem;
          font-family: var(--font-inter), Inter, sans-serif;
        }
        .nota-compartir-nativo,
        .nota-compartir-copiar {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          min-height: 44px;
          padding: 0 0.35rem;
          border: 0;
          background: transparent;
          color: var(--texto);
          font: inherit;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
        }
        .nota-compartir-nativo { cursor: default; margin-right: 0.35rem; }
        button.nota-compartir-nativo { cursor: pointer; }
        .nota-compartir-red {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          color: var(--titulo);
        }
        .nota-compartir-red:hover,
        .nota-compartir-copiar:hover,
        button.nota-compartir-nativo:hover { opacity: 0.72; }
        .nota-compartir-red:focus-visible,
        .nota-compartir-copiar:focus-visible,
        button.nota-compartir-nativo:focus-visible {
          outline: 2px solid var(--color-marino);
          outline-offset: 2px;
        }
      `}</style>
      {nativo ? (
        <button type="button" className="nota-compartir-nativo" onClick={compartirNativo}>
          <IconoCompartir />
          {compartir}
        </button>
      ) : (
        <span className="nota-compartir-nativo">
          <IconoCompartir />
          {compartir}
        </span>
      )}
      {redes.map((red) => (
        <a key={red.etiqueta} className="nota-compartir-red" href={red.href} target="_blank" rel="noopener noreferrer" aria-label={red.etiqueta}>
          {red.icono}
        </a>
      ))}
      <button type="button" className="nota-compartir-copiar" onClick={copiar} aria-live="polite">
        {copiado ? enlaceCopiado : copiarEnlace}
      </button>
    </div>
  );
}

function IconoCompartir() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M18 16.08a2.9 2.9 0 0 0-1.96.77L8.91 12.7a3.3 3.3 0 0 0 0-1.39l7.05-4.11A2.9 2.9 0 1 0 15 5a2.9 2.9 0 0 0 .05.5L8.05 9.6a3 3 0 1 0 0 4.8l7.02 4.12a2.9 2.9 0 1 0 2.93-2.44z"
      />
    </svg>
  );
}

function IconoFacebook() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#1877F2"
        d="M22 12.07C22 6.5 17.52 2 12 2S2 6.5 2 12.07C2 17.1 5.66 21.24 10.44 22v-7.03H7.9v-2.9h2.54V9.84c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22C18.34 21.24 22 17.1 22 12.07z"
      />
    </svg>
  );
}

function IconoLinkedin() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#0A66C2"
        d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.5 8.5h4V24h-4V8.5zM8.5 8.5h3.8v2.1h.05c.53-1 1.84-2.1 3.79-2.1 4.05 0 4.8 2.67 4.8 6.14V24h-4v-7.7c0-1.84-.03-4.2-2.56-4.2-2.56 0-2.95 2-2.95 4.06V24h-4V8.5z"
      />
    </svg>
  );
}

function IconoX() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622 5.911-6.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    </svg>
  );
}

function IconoWhatsapp() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#25D366"
        d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.95c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.41-.13-.95-.31-1.64-.6-2.88-1.24-4.76-4.14-4.9-4.33-.14-.2-1.16-1.54-1.16-2.94 0-1.4.73-2.09 1-2.37.26-.28.57-.35.76-.35h.55c.17 0 .41-.07.64.49.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.14.31-.28.48-.14.17-.3.37-.42.5-.14.14-.28.29-.12.56.16.28.72 1.18 1.54 1.91 1.06.94 1.95 1.24 2.23 1.38.28.13.44.11.6-.07.17-.17.7-.81.89-1.09.19-.28.37-.23.63-.14.26.1 1.64.77 1.92.91.28.14.47.21.54.33.07.12.07.68-.17 1.36z"
      />
    </svg>
  );
}
