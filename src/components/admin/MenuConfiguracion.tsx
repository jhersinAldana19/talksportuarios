"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SECCIONES_CONFIGURACION } from "@/components/admin/secciones-configuracion";

/** Pestañas de Configuración: una fila, la activa con una línea. Sin caja al lado del formulario. */
export function MenuConfiguracion() {
  const ruta = usePathname();

  return (
    <nav aria-label="Secciones de configuración" className="config-pestanas">
      <style>{`
        .config-pestanas {
          display: flex;
          gap: 1.35rem;
          margin-top: 1.15rem;
          border-bottom: 1px solid var(--borde);
          overflow-x: auto;
        }
        .config-pestanas a {
          flex: none;
          margin-bottom: -1px;
          padding: 0.45rem 0 0.65rem;
          border-bottom: 2px solid transparent;
          color: #656565;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.25;
          text-decoration: none;
          white-space: nowrap;
        }
        .config-pestanas a:hover { color: var(--titulo); }
        .config-pestanas a:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 3px;
        }
        .config-pestanas a[aria-current="page"] {
          color: var(--titulo);
          border-bottom-color: var(--titulo);
        }
        .dark .config-pestanas a { color: color-mix(in srgb, var(--claro) 62%, transparent); }
        .dark .config-pestanas a[aria-current="page"],
        .dark .config-pestanas a:hover { color: var(--claro); }
        .dark .config-pestanas a[aria-current="page"] { border-bottom-color: var(--claro); }
      `}</style>
      {SECCIONES_CONFIGURACION.map((s) => {
        const activa = ruta === s.href || ruta.startsWith(`${s.href}/`);
        return (
          <Link key={s.href} href={s.href} aria-current={activa ? "page" : undefined}>
            {s.texto}
          </Link>
        );
      })}
    </nav>
  );
}
