"use client";

import { useEffect, useRef, useState } from "react";
import { campo } from "@/components/clases-formulario";

export type OpcionSelector = { valor: string; texto: string };

// Sustituye al <select> nativo: el navegador pinta la opción activa de azul
// y eso no se puede cambiar. El valor viaja en un input para que el formulario lo envíe.
export function SelectorMarca({
  nombre,
  opciones,
  valor,
  valorInicial = "",
  onChange,
  requerido = false,
  deshabilitado = false,
  etiqueta,
  clase = "",
}: {
  nombre?: string;
  opciones: OpcionSelector[];
  valor?: string;
  valorInicial?: string;
  onChange?: (valor: string) => void;
  requerido?: boolean;
  deshabilitado?: boolean;
  etiqueta: string;
  clase?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const [interno, setInterno] = useState(valorInicial);
  const caja = useRef<HTMLDivElement>(null);
  const actual = valor !== undefined ? valor : interno;
  const elegida = opciones.find((opcion) => opcion.valor === actual);
  const ancho = clase.replace(/\bcampo-admin\b/g, "").trim();

  useEffect(() => {
    if (!abierto) return;
    function cerrar(evento: PointerEvent) {
      if (!caja.current?.contains(evento.target as Node)) setAbierto(false);
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAbierto(false);
    }
    document.addEventListener("pointerdown", cerrar);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", cerrar);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  function elegir(siguiente: string) {
    if (valor === undefined) setInterno(siguiente);
    onChange?.(siguiente);
    setAbierto(false);
  }

  return (
    <div className={`selector-marca ${ancho}`.trim()} ref={caja}>
      <style>{`
        .selector-marca { position: relative; width: 100%; }
        .selector-marca > button.campo-admin {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          width: 100%;
          text-align: left;
          cursor: pointer;
        }
        .selector-marca > button:disabled { cursor: not-allowed; }
        .selector-marca > button span {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .selector-marca > button span.vacio {
          color: color-mix(in srgb, var(--texto) 45%, transparent);
        }
        .selector-marca > button svg {
          width: 0.8rem;
          height: 0.8rem;
          flex: none;
          color: color-mix(in srgb, var(--texto) 55%, transparent);
          transition: transform 0.15s ease;
        }
        .selector-marca > button svg.abierto { transform: rotate(180deg); }
        .selector-marca-valor {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          padding: 0;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        .selector-marca ul {
          position: absolute;
          z-index: 30;
          top: calc(100% + 0.35rem);
          right: 0;
          left: 0;
          max-height: 16rem;
          margin: 0;
          padding: 0.3rem;
          overflow-y: auto;
          list-style: none;
          background: var(--superficie);
          border: 1px solid var(--borde);
          border-radius: 8px;
        }
        .selector-marca li button {
          display: block;
          width: 100%;
          border: 0;
          border-radius: 5px;
          background: transparent;
          padding: 0.5rem 0.7rem;
          font-size: 0.875rem;
          font-weight: 400;
          line-height: 1.35;
          color: var(--texto);
          text-align: left;
          cursor: pointer;
        }
        .selector-marca li button:hover {
          background: color-mix(in srgb, var(--texto) 6%, transparent);
        }
        .selector-marca li[aria-selected="true"] button {
          font-weight: 500;
          color: var(--titulo);
          background: color-mix(in srgb, var(--color-magenta) 12%, transparent);
          box-shadow: inset 2px 0 0 var(--color-magenta);
        }
      `}</style>
      <button
        type="button"
        className={campo}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label={etiqueta}
        disabled={deshabilitado}
        onClick={() => setAbierto((esta) => !esta)}
      >
        <span className={elegida && actual !== "" ? undefined : "vacio"}>
          {elegida?.texto ?? "Elige una opción"}
        </span>
        <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" className={abierto ? "abierto" : undefined}>
          <path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z" />
        </svg>
      </button>
      {nombre ? (
        <input
          className="selector-marca-valor"
          name={nombre}
          value={actual}
          required={requerido}
          disabled={deshabilitado}
          tabIndex={-1}
          readOnly
          aria-hidden="true"
        />
      ) : null}
      {abierto ? (
        <ul role="listbox" aria-label={etiqueta}>
          {opciones.map((opcion) => (
            <li key={opcion.valor || "vacio"} role="option" aria-selected={opcion.valor === actual}>
              <button type="button" onClick={() => elegir(opcion.valor)}>
                {opcion.texto}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
