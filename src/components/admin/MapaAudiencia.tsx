import { MapaMundo } from "@/components/admin/MapaMundo";
import { nombrePais } from "@/lib/paises";

export function MapaAudiencia({
  paises,
  total,
  esteMes,
}: {
  paises: { codigo: string; total: number }[];
  total: number;
  esteMes: number;
}) {
  const max = Math.max(1, ...paises.map((pais) => pais.total));

  return (
    <section className="audiencia" aria-labelledby="audiencia-titulo">
      <style>{`
        .audiencia {
          margin-top: 1.35rem;
          background: #ffffff;
          padding: 1.35rem 1.4rem 1.45rem;
        }
        .dark .audiencia { background: var(--superficie); }
        .audiencia h2 {
          margin: 0;
          font-size: 1.375rem;
          font-weight: 600;
          line-height: 1.2;
          color: var(--titulo);
        }
        .audiencia-cifras {
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem 2.5rem;
          margin-top: 1rem;
        }
        .audiencia-cifra { display: flex; align-items: baseline; gap: 0.4rem; }
        .audiencia-numero {
          font-size: 2rem;
          font-weight: 500;
          letter-spacing: -0.03em;
          font-variant-numeric: tabular-nums;
          color: var(--titulo);
        }
        .audiencia-unidad { font-size: 0.8125rem; color: #656565; }
        .audiencia-cuerpo {
          display: grid;
          gap: 1.5rem;
          margin-top: 1.25rem;
        }
        .audiencia-mapa { min-width: 0; }
        .audiencia-geochart { width: 100%; height: 22rem; }
        .audiencia-nota {
          margin: 0.35rem 0 0;
          font-size: 0.75rem;
          color: #656565;
        }
        .audiencia-lista { list-style: none; margin: 0; padding: 0; }
        .audiencia-fila {
          display: grid;
          grid-template-columns: 9rem 1fr auto;
          gap: 0.75rem;
          align-items: center;
          padding: 0.55rem 0;
          border-bottom: 1px solid #e4e4e4;
          font-size: 0.875rem;
        }
        .dark .audiencia-fila { border-bottom-color: rgb(254 253 253 / 0.12); }
        .audiencia-nombre { color: var(--titulo); font-weight: 500; }
        .audiencia-barra {
          height: 0.45rem;
          border-radius: 99px;
          background: color-mix(in srgb, var(--brand-primario) 14%, #ffffff);
          overflow: hidden;
        }
        .audiencia-barra span {
          display: block;
          height: 100%;
          background: var(--color-magenta);
        }
        .audiencia-total {
          font-variant-numeric: tabular-nums;
          color: var(--titulo);
        }
        .audiencia-vacio {
          margin: 1rem 0 0;
          max-width: 36rem;
          color: #656565;
          line-height: 1.5;
        }
        @media (min-width: 900px) {
          .audiencia-cuerpo { grid-template-columns: minmax(0, 1.4fr) minmax(16rem, 0.8fr); align-items: start; }
        }
      `}</style>
      <h2 id="audiencia-titulo">De dónde nos ven</h2>
      <div className="audiencia-cifras">
        <p className="audiencia-cifra">
          <span className="audiencia-numero">{total}</span>
          <span className="audiencia-unidad">visitas a la web</span>
        </p>
        <p className="audiencia-cifra">
          <span className="audiencia-numero">{esteMes}</span>
          <span className="audiencia-unidad">este mes</span>
        </p>
      </div>
      {paises.length === 0 ? (
        <p className="audiencia-vacio">
          Todavía no hay visitas con país. Se empiezan a anotar cuando esta versión está publicada y
          alguien entra al sitio desde internet. Una visita de prueba en esta computadora no tiene país.
        </p>
      ) : (
        <div className="audiencia-cuerpo">
          <div className="audiencia-mapa">
            <MapaMundo paises={paises} />
            <p className="audiencia-nota">En magenta, los países desde donde entraron.</p>
          </div>
          <ol className="audiencia-lista">
            {paises.map((pais) => (
              <li key={pais.codigo} className="audiencia-fila">
                <span className="audiencia-nombre">{nombrePais(pais.codigo)}</span>
                <span className="audiencia-barra" aria-hidden="true">
                  <span style={{ width: `${Math.max(8, (pais.total / max) * 100)}%` }} />
                </span>
                <span className="audiencia-total">{pais.total}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
