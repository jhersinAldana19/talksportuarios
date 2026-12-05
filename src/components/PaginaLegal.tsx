import type { ReactNode } from "react";

export function PaginaLegal({
  titulo,
  actualizado,
  children,
}: {
  titulo: string;
  actualizado: string;
  children: ReactNode;
}) {
  return (
    <article className="legal mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      <style>{`
        .legal h1 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 300;
          line-height: 1.2;
          color: var(--titulo);
        }
        .legal .fecha {
          margin: 0.75rem 0 0;
          font-size: 0.875rem;
          line-height: 1.4;
          color: color-mix(in srgb, var(--texto) 62%, transparent);
        }
        .legal h2 {
          margin: 2rem 0 0;
          font-size: 1.125rem;
          font-weight: 500;
          line-height: 1.35;
          color: var(--titulo);
        }
        .legal p,
        .legal li {
          font-size: 1rem;
          line-height: 1.6;
          color: color-mix(in srgb, var(--texto) 68%, transparent);
        }
        .legal p { margin: 0.75rem 0 0; }
        .legal ul { margin: 0.75rem 0 0; padding-left: 1.15rem; }
        .legal li { margin-top: 0.4rem; }
        .legal a { color: var(--color-magenta); text-decoration: none; }
        .legal a:hover { color: var(--color-magenta-oscuro); }
        @media (min-width: 640px) {
          .legal h1 { font-size: 2.25rem; }
        }
      `}</style>
      <h1>{titulo}</h1>
      <p className="fecha">Vigente desde el {actualizado}.</p>
      {children}
    </article>
  );
}
