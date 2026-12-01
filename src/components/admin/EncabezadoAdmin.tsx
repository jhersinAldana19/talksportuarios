import Link from "next/link";

export function EncabezadoAdmin({
  titulo,
  descripcion,
  volver,
  accion,
}: {
  titulo: string;
  descripcion?: string;
  volver?: { href: string; texto: string };
  accion?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
      <style>{`
        .modulo-admin {
          margin: 0;
          font-size: 1.125rem;
          line-height: 1.3;
          font-weight: 600;
          color: var(--titulo);
        }
        .ruta-admin {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 0.45rem;
          margin: 0;
          font-size: 1rem;
          line-height: 1.35;
          font-weight: 500;
          color: var(--titulo);
        }
        .ruta-admin a {
          color: #656565;
          font-weight: 500;
          text-decoration: none;
        }
        .ruta-admin a:hover { color: var(--titulo); }
        .ruta-admin a:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 3px;
        }
        .ruta-admin-sep { color: #656565; font-weight: 400; }
        .ruta-admin-actual { font-weight: 600; }
      `}</style>
      <div className="min-w-0">
        {volver ? (
          <h1 className="ruta-admin">
            <Link href={volver.href}>{volver.texto}</Link>
            <span className="ruta-admin-sep" aria-hidden="true">
              &gt;
            </span>
            <span className="ruta-admin-actual">{titulo}</span>
          </h1>
        ) : (
          <h1 className="modulo-admin">{titulo}</h1>
        )}
        {descripcion ? <p className="mt-2 max-w-prose text-sm leading-relaxed text-texto/80">{descripcion}</p> : null}
      </div>
      {accion ? <div className="w-full sm:w-auto">{accion}</div> : null}
    </header>
  );
}
