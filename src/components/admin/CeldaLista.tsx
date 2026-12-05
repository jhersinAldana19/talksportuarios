import type { ReactNode } from "react";

export function CeldaPrincipal({
  titulo,
  detalle,
  imagen,
  imagenAncha,
  avatar,
}: {
  titulo: string;
  detalle?: string;
  imagen?: string | null;
  imagenAncha?: boolean;
  /** Foto o iniciales. Si llega, tiene prioridad sobre `imagen`. */
  avatar?: ReactNode;
}) {
  return (
    <td>
      <div className="celda-principal">
        {avatar ? (
          avatar
        ) : imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imagen} alt="" className={imagenAncha ? "celda-principal-img es-ancha" : "celda-principal-img"} />
        ) : null}
        <div className="min-w-0">
          <span className="celda-lista-titulo">{titulo}</span>
          {detalle ? <span className="celda-lista-detalle">{detalle}</span> : null}
        </div>
      </div>
    </td>
  );
}

export function EstadoLista({ tono, children }: { tono: "activo" | "neutro" | "espera" | "atencion"; children: ReactNode }) {
  return <span className={`estado-lista es-${tono}`}>{children}</span>;
}
