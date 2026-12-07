function etiqueta(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("es-PE", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(anio, mes - 1, dia, 12)));
}

/** Barras de los últimos 30 días, para ver el pico y el día más bajo. */
export function GraficoVisitasDias({ dias }: { dias: { fecha: string; total: number }[] }) {
  const max = Math.max(1, ...dias.map((dia) => dia.total));
  const conVisitas = dias.filter((dia) => dia.total > 0);
  const pico = conVisitas.reduce<(typeof dias)[number] | null>(
    (mejor, dia) => (mejor === null || dia.total > mejor.total ? dia : mejor),
    null,
  );
  const bajo = conVisitas.reduce<(typeof dias)[number] | null>(
    (menor, dia) => (menor === null || dia.total < menor.total ? dia : menor),
    null,
  );

  const frase =
    pico === null
      ? "Todavía no hay visitas en estos 30 días."
      : conVisitas.length === 1
        ? `El único día con visitas es el ${etiqueta(pico.fecha)}, con ${pico.total}.`
        : `El pico fue el ${etiqueta(pico.fecha)}, con ${pico.total}. El día más bajo con visitas fue el ${etiqueta(bajo!.fecha)}, con ${bajo!.total}.`;

  const anchoBarra = 16;
  const hueco = 8;
  const altoPlot = 120;
  const margenInf = 36;
  const ancho = dias.length * (anchoBarra + hueco);
  const alto = altoPlot + margenInf + 8;

  return (
    <section className="visitas-dias" aria-labelledby="visitas-dias-titulo">
      <style>{`
        .visitas-dias {
          margin-top: 1.25rem;
          background: #ffffff;
          padding: 1.35rem 1.4rem 1.2rem;
        }
        .dark .visitas-dias { background: var(--superficie); }
        .visitas-dias h2 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--titulo);
        }
        .visitas-dias p {
          margin: 0.4rem 0 0.9rem;
          font-size: 0.875rem;
          line-height: 1.45;
          color: #656565;
        }
        .visitas-dias-marco { overflow-x: auto; }
        .visitas-dias svg { display: block; min-width: 100%; }
      `}</style>
      <h2 id="visitas-dias-titulo">Visitas por día</h2>
      <p>{frase}</p>
      <div className="visitas-dias-marco">
        <svg viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-labelledby="visitas-dias-titulo" style={{ minWidth: ancho }}>
          {dias.map((dia, indice) => {
            const altoBarra = dia.total === 0 ? 2 : Math.max(4, (dia.total / max) * altoPlot);
            const x = indice * (anchoBarra + hueco);
            const y = 8 + altoPlot - altoBarra;
            const mostrar = indice % 5 === 0 || indice === dias.length - 1;
            return (
              <g key={dia.fecha}>
                <rect
                  x={x}
                  y={y}
                  width={anchoBarra}
                  height={altoBarra}
                  rx="2"
                  fill={dia.total === pico?.total && dia.total > 0 ? "#DB165A" : "#252875"}
                  fillOpacity={dia.total === 0 ? 0.25 : 1}
                >
                  <title>{`${etiqueta(dia.fecha)}: ${dia.total}`}</title>
                </rect>
                {mostrar ? (
                  <text x={x + anchoBarra / 2} y={alto - 8} textAnchor="middle" fontSize="9" fill="#656565">
                    {etiqueta(dia.fecha).replace(".", "")}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

/** Cuántas personas abrieron cada página. */
export function ListaPaginas({ paginas }: { paginas: { ruta: string; titulo: string; total: number }[] }) {
  const max = Math.max(1, ...paginas.map((pagina) => pagina.total));
  return (
    <section className="paginas-visitas" aria-labelledby="paginas-visitas-titulo">
      <style>{`
        .paginas-visitas {
          margin-top: 1.25rem;
          background: #ffffff;
          padding: 1.35rem 1.4rem 1.15rem;
        }
        .dark .paginas-visitas { background: var(--superficie); }
        .paginas-visitas h2 {
          margin: 0 0 0.35rem;
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--titulo);
        }
        .paginas-visitas .vacio {
          margin: 0.6rem 0 0;
          font-size: 0.875rem;
          line-height: 1.45;
          color: #656565;
        }
        .paginas-visitas ol { list-style: none; margin: 0.4rem 0 0; padding: 0; }
        .paginas-visitas li {
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(6rem, 1fr) auto;
          gap: 0.75rem;
          align-items: center;
          padding: 0.55rem 0;
          border-bottom: 1px solid #e4e4e4;
          font-size: 0.875rem;
        }
        .dark .paginas-visitas li { border-bottom-color: rgb(254 253 253 / 0.12); }
        .paginas-visitas .nombre { color: var(--titulo); font-weight: 500; }
        .paginas-visitas .barra {
          height: 0.45rem;
          border-radius: 99px;
          background: color-mix(in srgb, var(--brand-primario) 14%, #ffffff);
          overflow: hidden;
        }
        .paginas-visitas .barra span {
          display: block;
          height: 100%;
          background: #252875;
        }
        .paginas-visitas .total {
          font-variant-numeric: tabular-nums;
          color: var(--titulo);
        }
      `}</style>
      <h2 id="paginas-visitas-titulo">Páginas</h2>
      {paginas.length === 0 ? (
        <p className="vacio">
          Todavía no hay páginas contadas. Cada dirección se anota una vez por visita, desde que esta
          versión está publicada.
        </p>
      ) : (
        <ol>
          {paginas.map((pagina) => (
            <li key={pagina.ruta}>
              <span className="nombre">{pagina.titulo}</span>
              <span className="barra" aria-hidden="true">
                <span style={{ width: `${Math.max(8, (pagina.total / max) * 100)}%` }} />
              </span>
              <span className="total">{pagina.total}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
