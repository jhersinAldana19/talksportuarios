"use client";

import { useRouter } from "next/navigation";
import type { KeyboardEvent, ReactNode } from "react";

function ir(evento: KeyboardEvent, href: string, navegar: (href: string) => void) {
  if (evento.key !== "Enter" && evento.key !== " ") return;
  evento.preventDefault();
  navegar(href);
}

/** Fila de la tabla. Un clic en el nombre abre la edición; las acciones no. */
export function FilaLista({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <tr
      className="fila-lista"
      tabIndex={0}
      onClick={() => router.push(href)}
      onKeyDown={(evento) => ir(evento, href, (ruta) => router.push(ruta))}
    >
      {children}
    </tr>
  );
}

export function CeldaAcciones({ children }: { children: ReactNode }) {
  return (
    <td className="num" onClick={(evento) => evento.stopPropagation()} onKeyDown={(evento) => evento.stopPropagation()}>
      <div className="tabla-acciones">{children}</div>
    </td>
  );
}

/** Tarjeta compacta: título en negro, dato secundario en gris, cifra a la derecha. */
export function TarjetaLista({
  href,
  titulo,
  detalle,
  cifra,
  meta,
  acciones,
  avatar,
}: {
  href: string;
  titulo: string;
  detalle?: string;
  cifra?: string;
  meta?: ReactNode;
  acciones?: ReactNode;
  avatar?: ReactNode;
}) {
  const router = useRouter();
  return (
    <article
      className="tarjeta-lista"
      tabIndex={0}
      onClick={() => router.push(href)}
      onKeyDown={(evento) => ir(evento, href, (ruta) => router.push(ruta))}
    >
      <div className="tarjeta-lista-cabecera">
        {avatar}
        <div className="min-w-0" style={{ flex: 1 }}>
          <h3 className="tarjeta-lista-titulo">{titulo}</h3>
          {detalle ? <p className="tarjeta-lista-detalle">{detalle}</p> : null}
        </div>
        {cifra ? <span className="tarjeta-lista-cifra">{cifra}</span> : null}
      </div>
      {meta ? <div className="tarjeta-lista-meta">{meta}</div> : null}
      {acciones ? (
        <div
          className="tabla-acciones tarjeta-lista-acciones"
          onClick={(evento) => evento.stopPropagation()}
          onKeyDown={(evento) => evento.stopPropagation()}
        >
          {acciones}
        </div>
      ) : null}
    </article>
  );
}
