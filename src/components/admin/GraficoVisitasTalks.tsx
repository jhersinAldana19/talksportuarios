"use client";

import { useState } from "react";
import type { AnioVisitas } from "@/services/talks";

const MAGENTA = "#DB165A";
const MAGENTA_SUAVE = "#F4C5D4";

function etiquetaCorta(titulo: string) {
  return titulo.length > 18 ? `${titulo.slice(0, 17)}…` : titulo;
}

export function GraficoVisitasTalks({
  anios,
  titulo = "Visitas",
  unidad = { uno: "Talk", varios: "Talks" },
  rutaBase = "/admin/talks",
  vacio = "Todavía no hay Talks publicados.",
  color = MAGENTA,
  colorCero = MAGENTA_SUAVE,
  idTitulo = "grafico-visitas-titulo",
  publicado = "publicados",
}: {
  anios: AnioVisitas[];
  titulo?: string;
  unidad?: { uno: string; varios: string };
  rutaBase?: string;
  vacio?: string;
  color?: string;
  colorCero?: string;
  idTitulo?: string;
  publicado?: string;
}) {
  const [anioActivo, setAnioActivo] = useState(anios[0]?.anio ?? 0);
  const anio = anios.find((item) => item.anio === anioActivo) ?? anios[0];
  const talks = anio?.talks ?? [];
  const max = Math.max(1, ...talks.map((talk) => talk.visitas));

  const anchoBarra = 34;
  const hueco = 20;
  const margenIzq = 36;
  const margenInf = 96;
  const margenSup = 22;
  const altoPlot = 168;
  const ancho = Math.max(margenIzq + talks.length * (anchoBarra + hueco) + 16, 320);
  const alto = altoPlot + margenInf + margenSup;

  return (
    <section className="grafico-visitas" aria-labelledby={idTitulo}>
      <style>{`
        .grafico-visitas {
          margin-top: 1.75rem;
          padding: 1.35rem 1.4rem 1.15rem;
          background: #ffffff;
          border: 0;
          border-radius: 0;
        }
        .dark .grafico-visitas {
          background: var(--superficie);
          border-color: rgb(254 253 253 / 0.12);
        }
        .grafico-visitas-cabecera {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 0.85rem 1.5rem;
        }
        .grafico-visitas-titulo {
          margin: 0;
          font-size: 1.375rem;
          line-height: 1.2;
          font-weight: 600;
          color: var(--titulo);
        }
        .grafico-visitas-suma {
          margin: 0.3rem 0 0;
          font-size: 0.875rem;
          color: #656565;
        }
        .dark .grafico-visitas-suma { color: rgb(254 253 253 / 0.62); }
        .grafico-visitas-anios { display: flex; flex-wrap: wrap; gap: 0.35rem; }
        .grafico-visitas-anio {
          border: 1px solid #ddddef;
          background: #ffffff;
          color: var(--titulo);
          font: inherit;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.25;
          padding: 0.35rem 0.75rem;
          border-radius: 3px;
          cursor: pointer;
        }
        .dark .grafico-visitas-anio {
          background: transparent;
          border-color: rgb(254 253 253 / 0.16);
        }
        .grafico-visitas-anio:hover { border-color: #252875; }
        .grafico-visitas-anio.es-activo {
          background: #252875;
          border-color: #252875;
          color: #ffffff;
        }
        .grafico-visitas-anio:focus-visible {
          outline: 2px solid #252875;
          outline-offset: 2px;
        }
        .grafico-visitas-scroll {
          margin-top: 1.1rem;
          overflow-x: auto;
        }
        .grafico-visitas-svg { display: block; min-width: 100%; max-width: none; }
        .grafico-visitas-guia { stroke: #ddddef; stroke-width: 1; stroke-dasharray: 3 4; }
        .grafico-visitas-eje { stroke: #ddddef; stroke-width: 1; }
        .grafico-visitas-y { fill: #656565; font-size: 11px; text-anchor: end; }
        .grafico-visitas-valor { fill: #db165a; font-size: 12px; font-weight: 600; text-anchor: middle; }
        .grafico-visitas-nombre { fill: #656565; font-size: 11px; text-anchor: end; }
        .grafico-visitas-barra { fill: #db165a; }
        .grafico-visitas-barra.es-cero { fill: #f4c5d4; }
        .grafico-visitas-vacio { margin: 0.85rem 0 0.4rem; font-size: 0.875rem; color: #656565; }
      `}</style>

      <div className="grafico-visitas-cabecera">
        <div>
          <h2 id={idTitulo} className="grafico-visitas-titulo">
            {titulo}
          </h2>
          {anio ? (
            <p className="grafico-visitas-suma">
              {anio.total.toLocaleString("es-PE")} {anio.total === 1 ? "visita" : "visitas"} en {anio.anio}
              {" · "}
              {anio.talks.length} {anio.talks.length === 1 ? unidad.uno : unidad.varios}
            </p>
          ) : null}
        </div>
        {anios.length > 1 ? (
          <div className="grafico-visitas-anios" role="tablist" aria-label="Año de publicación">
            {anios.map((item) => (
              <button
                key={item.anio}
                type="button"
                role="tab"
                aria-selected={item.anio === anio?.anio}
                className={`grafico-visitas-anio${item.anio === anio?.anio ? " es-activo" : ""}`}
                onClick={() => setAnioActivo(item.anio)}
              >
                {item.anio}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {talks.length === 0 ? (
        <p className="grafico-visitas-vacio">{vacio}</p>
      ) : (
        <div className="grafico-visitas-scroll">
          <svg
            className="grafico-visitas-svg"
            viewBox={`0 0 ${ancho} ${alto}`}
            role="img"
            aria-label={`Visitas de ${unidad.varios} ${publicado} en ${anio?.anio}. El mayor tiene ${max}.`}
            style={{ width: ancho, height: alto }}
          >
            {[0, 0.5, 1].map((frac) => {
              const y = margenSup + altoPlot * (1 - frac);
              const valor = Math.round(max * frac);
              return (
                <g key={frac}>
                  <line className="grafico-visitas-guia" x1={margenIzq} x2={ancho - 8} y1={y} y2={y} />
                  <text className="grafico-visitas-y" x={margenIzq - 8} y={y + 4}>
                    {valor}
                  </text>
                </g>
              );
            })}
            <line
              className="grafico-visitas-eje"
              x1={margenIzq}
              x2={ancho - 8}
              y1={margenSup + altoPlot}
              y2={margenSup + altoPlot}
            />
            {talks.map((talk, i) => {
              const x = margenIzq + hueco / 2 + i * (anchoBarra + hueco);
              const h = (talk.visitas / max) * (altoPlot - 8);
              const y = margenSup + altoPlot - Math.max(h, 0);
              const base = margenSup + altoPlot;
              const altura = talk.visitas === 0 ? 4 : h;
              const techo = talk.visitas === 0 ? base - 4 : y;
              return (
                <a key={talk.id} href={`${rutaBase}/${talk.id}`}>
                  <rect
                    x={x}
                    y={techo}
                    width={anchoBarra}
                    height={altura}
                    rx={3}
                    fill={talk.visitas === 0 ? colorCero : color}
                  >
                    <title>{`${talk.titulo}. ${talk.detalle}. ${talk.visitas} ${talk.visitas === 1 ? "visita" : "visitas"}`}</title>
                  </rect>
                  {talk.visitas > 0 ? (
                    <text className="grafico-visitas-valor" x={x + anchoBarra / 2} y={techo - 6} style={{ fill: color }}>
                      {talk.visitas.toLocaleString("es-PE")}
                    </text>
                  ) : null}
                  <text
                    className="grafico-visitas-nombre"
                    x={x + anchoBarra / 2}
                    y={base + 10}
                    transform={`rotate(-55 ${x + anchoBarra / 2} ${base + 10})`}
                  >
                    {etiquetaCorta(talk.titulo)}
                  </text>
                </a>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
