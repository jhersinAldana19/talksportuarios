const ANCHOS = ["72%", "54%", "80%", "46%", "68%", "58%"];

function Bloque({ className, ancho }: { className?: string; ancho?: string }) {
  return (
    <span
      className={className ? `esqueleto-bloque ${className}` : "esqueleto-bloque"}
      style={ancho ? { width: ancho } : undefined}
    />
  );
}

function Estilos() {
  return (
    <style>{`
      .esqueleto { animation: esqueleto-pulso 1.4s ease-in-out infinite; }
      .esqueleto-bloque {
        display: block;
        border-radius: 3px;
        background: #e6e6ee;
      }
      .esqueleto-tabla { margin-top: 1.25rem; background: #ffffff; }
      .esqueleto-cabecera {
        height: 2.6rem;
        background: #f7f7f9;
        border-bottom: 1px solid #e4e4e4;
      }
      .esqueleto-fila {
        display: grid;
        grid-template-columns: minmax(0, 1.6fr) 7.5rem 6.5rem 4.5rem;
        gap: 1rem;
        align-items: center;
        padding: 0.9rem 1rem;
        border-bottom: 1px solid #e4e4e4;
      }
      .esqueleto-fila:last-child { border-bottom: 0; }
      .esqueleto-fichas {
        display: grid;
        gap: 0.85rem;
        margin-top: 1.5rem;
        grid-template-columns: 1fr;
      }
      .esqueleto-ficha { height: 7.25rem; background: #ffffff; padding: 1.35rem 1.4rem; }
      .esqueleto-grafico { height: 16rem; margin-top: 1.75rem; background: #ffffff; }
      .esqueleto-seccion { margin-top: 0.75rem; background: #ffffff; padding: 1.35rem 1.4rem; }
      .dark .esqueleto-bloque { background: rgb(254 253 253 / 0.12); }
      .dark .esqueleto-tabla,
      .dark .esqueleto-ficha,
      .dark .esqueleto-grafico,
      .dark .esqueleto-seccion { background: var(--superficie); }
      .dark .esqueleto-cabecera { background: rgb(254 253 253 / 0.06); border-bottom-color: rgb(254 253 253 / 0.1); }
      .dark .esqueleto-fila { border-bottom-color: rgb(254 253 253 / 0.1); }
      @media (min-width: 720px) {
        .esqueleto-fichas { grid-template-columns: 1fr 1fr; }
      }
      @media (min-width: 1100px) {
        .esqueleto-fichas { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      }
      @keyframes esqueleto-pulso {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.45; }
      }
      @media (prefers-reduced-motion: reduce) {
        .esqueleto { animation: none; }
      }
    `}</style>
  );
}

function Marco({ children }: { children: React.ReactNode }) {
  return (
    <div className="esqueleto" aria-busy="true" aria-live="polite">
      <Estilos />
      <span className="sr-only">Cargando</span>
      {children}
    </div>
  );
}

function Filas() {
  return (
    <div className="esqueleto-tabla">
      <div className="esqueleto-cabecera" />
      {ANCHOS.map((ancho) => (
        <div key={ancho} className="esqueleto-fila">
          <Bloque className="h-3.5" ancho={ancho} />
          <Bloque className="h-3.5 w-16" />
          <Bloque className="h-5 w-20" />
          <Bloque className="h-3.5 w-8 justify-self-end" />
        </div>
      ))}
    </div>
  );
}

/** Lista de un módulo: título, búsqueda y filas. */
export function EsqueletoLista() {
  return (
    <Marco>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Bloque className="h-8 w-40" />
          <Bloque className="mt-3 h-3.5 w-72 max-w-full" />
        </div>
        <Bloque className="h-10 w-36" />
      </div>
      <Bloque className="mt-6 h-10 w-full max-w-sm" />
      <Filas />
    </Marco>
  );
}

/** Solo las filas, cuando el título del módulo ya está en pantalla. */
export function EsqueletoTabla() {
  return (
    <Marco>
      <Filas />
    </Marco>
  );
}

/** Inicio del panel: fichas y los dos gráficos. */
export function EsqueletoInicio() {
  return (
    <Marco>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Bloque className="h-8 w-28" />
        <Bloque className="h-10 w-36" />
      </div>
      <div className="esqueleto-fichas">
        {["a", "b", "c", "d", "e"].map((id) => (
          <div key={id} className="esqueleto-ficha">
            <Bloque className="h-3 w-16" />
            <Bloque className="mt-4 h-8 w-14" />
            <Bloque className="mt-3 h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="esqueleto-grafico" />
      <div className="esqueleto-grafico" />
    </Marco>
  );
}

function Secciones() {
  return (
    <>
      {["a", "b", "c"].map((id) => (
        <div key={id} className="esqueleto-seccion">
          <Bloque className="h-4 w-32" />
          <Bloque className="mt-4 h-10 w-full" />
          <Bloque className="mt-3 h-10 w-full" />
        </div>
      ))}
    </>
  );
}

/** Formulario de alta o edición. */
export function EsqueletoFormulario() {
  return (
    <Marco>
      <Bloque className="h-3.5 w-24" />
      <Bloque className="mt-3 h-8 w-56 max-w-full" />
      <Secciones />
    </Marco>
  );
}

/** Campos del formulario, cuando el título ya está en pantalla. */
export function EsqueletoCampos() {
  return (
    <Marco>
      <Secciones />
    </Marco>
  );
}
