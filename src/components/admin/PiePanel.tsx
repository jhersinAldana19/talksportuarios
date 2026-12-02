import Link from "next/link";
import { BotonCerrarSesion } from "@/components/admin/BotonCerrarSesion";
import { IconoVerSitio } from "@/components/admin/iconos-panel";

/** Pie de la barra: sitio público, quién está dentro y salir. */
export function PiePanel({ nombre }: { nombre: string }) {
  const rol = "Administrador";
  const muestraRol = nombre.trim().toLowerCase() !== rol.toLowerCase();

  return (
    <div className="pie-panel">
      <style>{`
        .pie-panel {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.15rem;
          padding: 0.55rem 0.85rem 0.35rem;
        }
        .pie-panel-sitio,
        .pie-panel .boton-cerrar-sesion {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          width: 100%;
          border: 0;
          background: transparent;
          color: rgb(254 253 253 / 0.92);
          padding: 0.45rem 0.15rem;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.25;
          text-decoration: none;
          cursor: pointer;
          text-align: left;
        }
        .pie-panel-sitio {
          margin-bottom: 0.85rem;
          padding-bottom: 0.85rem;
          border-bottom: 1px solid rgb(254 253 253 / 0.22);
        }
        .pie-panel-sitio:hover,
        .pie-panel .boton-cerrar-sesion:hover { color: #ffffff; }
        .pie-panel-sitio:focus-visible,
        .pie-panel .boton-cerrar-sesion:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 2px;
        }
        .pie-panel-icono {
          display: inline-flex;
          width: 1.05rem;
          height: 1.05rem;
          flex: none;
        }
        .pie-panel-quien {
          margin: 0.15rem 0 0.2rem;
          padding: 0 0.15rem;
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 0.8125rem;
          line-height: 1.35;
          font-weight: 400;
          color: rgb(254 253 253 / 0.72);
        }
        .pie-panel-nombre { font-weight: 500; color: rgb(254 253 253 / 0.92); }
      `}</style>
      <Link href="/" target="_blank" rel="noopener noreferrer" className="pie-panel-sitio">
        <span className="pie-panel-icono" aria-hidden="true">
          <IconoVerSitio />
        </span>
        Ver sitio público
      </Link>
      <p className="pie-panel-quien">
        <span className="pie-panel-nombre">{nombre}</span>
        {muestraRol ? <span> · {rol}</span> : null}
      </p>
      <BotonCerrarSesion />
    </div>
  );
}
