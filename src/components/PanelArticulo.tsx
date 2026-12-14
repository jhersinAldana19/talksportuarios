"use client";

import { useState } from "react";

/** Panel fijo del artículo: imprimir, copiar el enlace y bajar el texto. Todo en negro y gris. */
export function PanelArticulo({
  url,
  titulo,
  texto,
  archivo,
  etiquetas,
}: {
  url: string;
  titulo: string;
  texto: string;
  archivo: string;
  etiquetas: { imprimir: string; copiar: string; descargar: string; copiado: string };
}) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const campo = document.createElement("textarea");
      campo.value = url;
      document.body.appendChild(campo);
      campo.select();
      document.execCommand("copy");
      campo.remove();
    }
    setCopiado(true);
  }

  function descargar() {
    const blob = new Blob([`${titulo}\n\n${texto}\n\n${url}\n`], { type: "text/plain;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `${archivo}.txt`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }

  return (
    <aside className="voz-fija" aria-label={etiquetas.imprimir}>
      <div className="voz-panel">
        <div className="voz-panel-fila">
          <button type="button" onClick={() => window.print()} aria-label={etiquetas.imprimir}>
            <IconoImprimir />
          </button>
          <p className="voz-panel-titulo">{etiquetas.imprimir}</p>
          <button type="button" onClick={copiar} aria-label={etiquetas.copiar}>
            <IconoCompartir />
          </button>
        </div>

        <div className="voz-panel-fila">
          <span />
          <div className="voz-panel-texto">
            <p>{etiquetas.copiar}</p>
            <span>{copiado ? etiquetas.copiado : "URL"}</span>
          </div>
          <button type="button" onClick={copiar} aria-label={etiquetas.copiar}>
            <IconoEnlace />
          </button>
        </div>

        <div className="voz-panel-fila">
          <span />
          <div className="voz-panel-texto">
            <p>{etiquetas.descargar}</p>
            <span>TXT</span>
          </div>
          <button type="button" onClick={descargar} aria-label={etiquetas.descargar}>
            <IconoBajar />
          </button>
        </div>
      </div>
    </aside>
  );
}

function IconoImprimir() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M7 8V3.5h10V8" />
      <path d="M7 17H5.5A1.5 1.5 0 0 1 4 15.5v-5A1.5 1.5 0 0 1 5.5 9h13A1.5 1.5 0 0 1 20 10.5v5a1.5 1.5 0 0 1-1.5 1.5H17" />
      <path d="M7 14h10v6.5H7z" />
    </svg>
  );
}

function IconoCompartir() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="7" cy="12" r="2.2" />
      <circle cx="16.5" cy="7" r="2.2" />
      <circle cx="16.5" cy="17" r="2.2" />
      <path d="M9 11.1 14.4 8.1M9 12.9l5.4 3" />
    </svg>
  );
}

function IconoEnlace() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M10 13.5a4 4 0 0 0 5.7.4l2.3-2.3a4 4 0 0 0-5.7-5.7l-1.3 1.3" />
      <path d="M14 10.5a4 4 0 0 0-5.7-.4L6 12.4a4 4 0 0 0 5.7 5.7l1.3-1.3" />
    </svg>
  );
}

function IconoBajar() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 4v11" />
      <path d="M7.5 11.5 12 16l4.5-4.5" />
      <path d="M5 19.5h14" />
    </svg>
  );
}
