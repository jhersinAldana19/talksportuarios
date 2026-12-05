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
          font-size: 1.5rem;
          line-height: 1.15;
          font-weight: 300;
          letter-spacing: -0.02em;
          color: var(--titulo);
        }
        .ruta-admin-padre {
          margin: 0 0 0.28rem;
          font-size: 0.8125rem;
          font-weight: 500;
          line-height: 1.2;
        }
        .ruta-admin-padre a {
          color: #656565;
          text-decoration: none;
        }
        .ruta-admin-padre a:hover { color: var(--color-magenta); }
        .ruta-admin-padre a:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 3px;
        }
        .dark .ruta-admin-padre a { color: rgb(254 253 253 / 0.62); }
        .dark .ruta-admin-padre a:hover { color: var(--color-magenta); }
        @media (min-width: 720px) {
          .modulo-admin { font-size: 1.75rem; }
        }
      `}</style>
      <div className="min-w-0">
        {volver ? <p className="ruta-admin-padre"><Link href={volver.href}>{volver.texto}</Link></p> : null}
        <h1 className="modulo-admin">{titulo}</h1>
        {descripcion ? <p className="mt-2 max-w-prose text-sm leading-relaxed text-texto/80">{descripcion}</p> : null}
      </div>
      {accion ? <div className="w-full sm:w-auto">{accion}</div> : null}
    </header>
  );
}
