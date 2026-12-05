"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ControlesPaginacion } from "@/components/admin/ControlesPaginacion";
import { POR_PAGINA_TABLA, rangoPagina } from "@/components/admin/paginacion";

type Vista = "filas" | "tarjetas";

function normalizar(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("es-PE");
}

type Props = {
  /** Fila <tr> del thead. */
  encabezado: ReactNode;
  /** Filas <tr> ya renderizadas (una por registro). */
  filas: ReactNode[];
  /** Misma cantidad y orden que `filas`. Si llega, aparece el cambio de vista. */
  tarjetas?: ReactNode[];
  /** Recuerda la vista de este listado en el navegador. */
  claveVista?: string;
  /** Mismo orden que `filas`. Si llega, aparece el buscador. */
  textos?: string[];
  placeholderBusqueda?: string;
  porPagina?: number;
  classNameMarco?: string;
  classNameTabla?: string;
};

function IconoFilas() {
  return (
    <svg viewBox="0 0 24 24" className="vista-icono" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

function IconoTarjetas() {
  return (
    <svg viewBox="0 0 24 24" className="vista-icono" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" rx="1" />
      <rect x="13" y="4" width="7" height="7" rx="1" />
      <rect x="4" y="13" width="7" height="7" rx="1" />
      <rect x="13" y="13" width="7" height="7" rx="1" />
    </svg>
  );
}

/** Tabla del panel con paginación y, si hay tarjetas, cambio entre filas y tarjetas. */
export function TablaPaginada({
  encabezado,
  filas,
  tarjetas,
  claveVista = "listado",
  textos,
  placeholderBusqueda = "Buscar",
  porPagina = POR_PAGINA_TABLA,
  classNameMarco = "tabla-marco",
  classNameTabla = "tabla-panel",
}: Props) {
  const [pagina, setPagina] = useState(1);
  const [vista, setVista] = useState<Vista>("filas");
  const [busqueda, setBusqueda] = useState("");
  const puedeBuscar = Boolean(textos && textos.length === filas.length);
  const consulta = normalizar(busqueda.trim());
  const indices = filas
    .map((_, indice) => indice)
    .filter((indice) => !consulta || normalizar(textos?.[indice] ?? "").includes(consulta));
  const total = indices.length;
  const { actual, paginas, inicio, fin } = rangoPagina(pagina, porPagina, total);
  const elegidos = indices.slice(inicio, fin);
  const visibles = elegidos.map((indice) => filas[indice]);
  const tarjetasVisibles = elegidos.map((indice) => tarjetas?.[indice]);
  const puedeTarjetas = Boolean(tarjetas && tarjetas.length === filas.length);

  useEffect(() => {
    const guardada = window.localStorage.getItem(`panel-vista:${claveVista}`);
    if (guardada === "filas" || guardada === "tarjetas") setVista(guardada);
  }, [claveVista]);

  function elegir(siguiente: Vista) {
    setVista(siguiente);
    window.localStorage.setItem(`panel-vista:${claveVista}`, siguiente);
  }

  return (
    <div>
      <style>{`
        .vista-barra {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          margin-top: 1.15rem;
        }
        .vista-buscar {
          flex: 1;
          max-width: 22rem;
          min-height: 2rem;
          box-sizing: border-box;
          border: 1px solid #e4e4e4;
          border-radius: 8px;
          background: #ffffff;
          color: #1a1a1a;
          padding: 0.35rem 0.75rem;
          font: inherit;
          font-size: 0.875rem;
        }
        .vista-buscar::placeholder { color: #a1a1a1; }
        .dark .vista-buscar {
          background: rgb(254 253 253 / 0.06);
          border-color: rgb(254 253 253 / 0.14);
          color: var(--texto);
        }
        .vista-buscar:focus-visible {
          outline: 2px solid #252875;
          outline-offset: 1px;
          border-color: #252875;
        }
        .vista-vacio {
          margin: 0.85rem 0 0;
          font-size: 0.875rem;
          color: #656565;
        }
        .vista-cambio { display: inline-flex; gap: 0.35rem; }
        .vista-cambio button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          padding: 0;
          border: 1px solid #e4e4e4;
          border-radius: 8px;
          background: #ffffff;
          color: #656565;
          cursor: pointer;
        }
        .dark .vista-cambio button {
          background: transparent;
          border-color: rgb(254 253 253 / 0.16);
          color: rgb(254 253 253 / 0.62);
        }
        .vista-cambio button[aria-pressed="true"] {
          border-color: #252875;
          color: #252875;
        }
        .dark .vista-cambio button[aria-pressed="true"] {
          border-color: rgb(254 253 253 / 0.85);
          color: #ffffff;
        }
        .vista-cambio button:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 2px;
        }
        .vista-icono { width: 1rem; height: 1rem; }
      `}</style>
      {puedeBuscar || puedeTarjetas ? (
        <div className="vista-barra">
          {puedeBuscar ? (
            <input
              type="search"
              className="vista-buscar"
              value={busqueda}
              placeholder={placeholderBusqueda}
              aria-label={placeholderBusqueda}
              onChange={(evento) => {
                setBusqueda(evento.target.value);
                setPagina(1);
              }}
            />
          ) : (
            <span />
          )}
          {puedeTarjetas ? (
          <div className="vista-cambio" role="group" aria-label="Forma de ver el listado">
            <button type="button" aria-pressed={vista === "filas"} aria-label="Ver en filas" onClick={() => elegir("filas")}>
              <IconoFilas />
            </button>
            <button
              type="button"
              aria-pressed={vista === "tarjetas"}
              aria-label="Ver en tarjetas"
              onClick={() => elegir("tarjetas")}
            >
              <IconoTarjetas />
            </button>
          </div>
          ) : null}
        </div>
      ) : null}
      {total === 0 && consulta ? (
        <p className="vista-vacio">No hay resultados.</p>
      ) : vista === "tarjetas" && puedeTarjetas ? (
        <div className="vista-tarjetas" style={{ marginTop: "0.75rem" }}>
          {tarjetasVisibles}
        </div>
      ) : (
        <div className={classNameMarco} style={puedeBuscar || puedeTarjetas ? { marginTop: "0.75rem" } : undefined}>
          <table className={classNameTabla}>
            <thead>{encabezado}</thead>
            <tbody>{visibles}</tbody>
          </table>
        </div>
      )}
      <ControlesPaginacion
        pagina={actual}
        paginas={paginas}
        total={total}
        desde={total === 0 ? 0 : inicio + 1}
        hasta={fin}
        onCambiar={setPagina}
      />
    </div>
  );
}
