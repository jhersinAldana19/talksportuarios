"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ENLACES_PANEL } from "@/components/admin/enlaces-panel";
import {
  IconoConfiguracion,
  IconoConsultas,
  IconoDestacados,
  IconoEventos,
  IconoInicio,
  IconoInvitados,
  IconoNoticias,
  IconoPartners,
  IconoTalks,
} from "@/components/admin/iconos-panel";

const ICONOS = {
  inicio: IconoInicio,
  talks: IconoTalks,
  invitados: IconoInvitados,
  eventos: IconoEventos,
  noticias: IconoNoticias,
  partners: IconoPartners,
  destacados: IconoDestacados,
  consultas: IconoConsultas,
  configuracion: IconoConfiguracion,
} as const;

export function NavegacionPanel({ pendientes = 0 }: { pendientes?: number }) {
  const ruta = usePathname();

  return (
    <nav aria-label="Panel" className="nav-panel">
      <style>{`
        .nav-panel {
          padding: 0.35rem 0.75rem 0.75rem;
        }
        .nav-panel ul {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .nav-panel a {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.7rem 0.85rem;
          border-radius: 0.6rem;
          color: rgb(254 253 253 / 0.88);
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.25;
          text-decoration: none;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .nav-panel a:hover {
          background: rgb(254 253 253 / 0.1);
          color: var(--color-claro);
        }
        .nav-panel a[aria-current="page"] {
          background: rgb(254 253 253 / 0.12);
          color: var(--color-claro);
          box-shadow: inset 3px 0 0 var(--color-magenta);
        }
        .nav-panel a:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 2px;
        }
        .nav-panel-icono {
          display: inline-flex;
          width: 1.15rem;
          height: 1.15rem;
          flex: none;
          opacity: 0.9;
        }
        .nav-panel-badge {
          margin-left: auto;
          min-width: 1.25rem;
          height: 1.25rem;
          padding: 0 0.35rem;
          border-radius: 999px;
          background: var(--color-magenta);
          color: #ffffff;
          font-size: 0.75rem;
          font-weight: 600;
          line-height: 1.25rem;
          text-align: center;
        }
      `}</style>
      <ul>
        {ENLACES_PANEL.map((enlace) => {
          const activo = enlace.href === "/admin" ? ruta === "/admin" : ruta.startsWith(enlace.href);
          const Icono = ICONOS[enlace.id];
          return (
            <li key={enlace.href}>
              <Link href={enlace.href} aria-current={activo ? "page" : undefined}>
                <span className="nav-panel-icono">
                  <Icono />
                </span>
                {enlace.texto}
                {enlace.id === "consultas" && pendientes > 0 ? (
                  <span className="nav-panel-badge">{pendientes > 99 ? "99+" : pendientes}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
