import Link from "next/link";
import { Suspense } from "react";
import { BotonTema } from "@/components/BotonTema";
import { Avatar } from "@/components/admin/Avatar";
import { MenuPanelMovil } from "@/components/admin/MenuPanelMovil";
import { PiePanel } from "@/components/admin/PiePanel";
import { NavegacionPanel } from "@/components/admin/NavegacionPanel";
import { Logo } from "@/components/Logo";
import { exigirAdmin } from "@/lib/sesion";
import { obtenerAdminPorId } from "@/services/admins";
import { contarConsultasPendientes } from "@/services/consultas";
import { obtenerMarca } from "@/services/configuracion";

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="px-4 py-6 text-texto">Cargando panel…</p>}>
      <MarcoPanel>{children}</MarcoPanel>
    </Suspense>
  );
}

async function MarcoPanel({ children }: { children: React.ReactNode }) {
  const [sesion, marca, pendientes] = await Promise.all([
    exigirAdmin(),
    obtenerMarca(),
    contarConsultasPendientes(),
  ]);
  const admin = sesion.user.id ? await obtenerAdminPorId(sesion.user.id) : null;
  const nombreVisible = admin?.nombre ?? sesion.user.name ?? "administrador";

  return (
    <div className="marco-panel">
      <style>{`
        .marco-panel { flex: 1; min-height: 100dvh; background: #f7f7fc; }
        .dark .marco-panel { background: var(--fondo); }
        .barra-panel { background: var(--color-marino); color: var(--color-claro); }
        .barra-escritorio { display: none; }
        .barra-panel-cabecera {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 1.1rem 1rem 0.85rem;
        }
        .barra-panel-pie {
          margin-top: auto;
          padding: 0.7rem 0.45rem 0.95rem;
          border-top: 1px solid rgb(254 253 253 / 0.12);
        }
        .zona-panel {
          display: flex;
          min-height: 100dvh;
          flex-direction: column;
          --titulo: #1a1a1a;
        }
        .dark .zona-panel { --titulo: var(--brand-terciario); }
        .barra-bienvenida {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          position: sticky;
          top: 0;
          z-index: 20;
          background: var(--superficie);
          border-bottom: 1px solid var(--borde);
          padding: 0.75rem 1rem;
        }
        .barra-bienvenida p {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 0.875rem;
        }
        .tabla-marco {
          margin-top: 1.5rem;
          overflow: auto;
          -webkit-overflow-scrolling: touch;
          background: #ffffff;
          border: 0;
          border-radius: 0;
          padding: 0;
        }
        .dark .tabla-marco {
          background: var(--superficie);
          border-color: rgb(254 253 253 / 0.12);
        }
        .tabla-panel {
          width: 100%;
          min-width: 32rem;
          border-collapse: collapse;
          background: transparent;
          border: 0;
        }
        .tabla-panel th {
          text-align: left;
          font-size: 0.8125rem;
          font-weight: 600;
          letter-spacing: 0;
          text-transform: none;
          color: #1a1a1a;
          background: #f7f7f9;
          padding: 0.7rem 1rem;
          border-bottom: 1px solid #e4e4e4;
        }
        .tabla-panel td {
          padding: 0.85rem 1rem;
          border-bottom: 1px solid #e4e4e4;
          vertical-align: middle;
          color: var(--texto);
          font-size: 0.875rem;
        }
        .tabla-panel tbody tr:hover td { background: #f7f7fb; }
        .tabla-panel td.dato,
        .tabla-panel td.num { color: #656565; font-size: 0.8125rem; font-weight: 500; }
        .dark .tabla-panel td.dato,
        .dark .tabla-panel td.num { color: rgb(254 253 253 / 0.62); }
        .fila-lista { cursor: pointer; }
        .fila-lista:hover .celda-lista-titulo,
        .tarjeta-lista:hover .tarjeta-lista-titulo { color: var(--color-magenta); }
        .fila-lista:focus-visible { outline: 2px solid var(--color-magenta); outline-offset: -2px; }
        .vista-tarjetas {
          display: grid;
          gap: 0.75rem;
          grid-template-columns: 1fr;
        }
        @media (min-width: 720px) {
          .vista-tarjetas { grid-template-columns: 1fr 1fr; }
        }
        @media (min-width: 1100px) {
          .vista-tarjetas { grid-template-columns: 1fr 1fr 1fr; }
        }
        .tarjeta-lista {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          background: #ffffff;
          border: 0;
          border-radius: 0;
          padding: 0.95rem 1rem 0.8rem;
          cursor: pointer;
          text-align: left;
        }
        .dark .tarjeta-lista { background: var(--superficie); }
        .tarjeta-lista:hover { background: #f7f7fb; }
        .dark .tarjeta-lista:hover { background: rgb(254 253 253 / 0.04); }
        .tarjeta-lista:focus-visible { outline: 2px solid var(--color-magenta); outline-offset: 2px; }
        .tarjeta-lista-cabecera {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .tarjeta-lista-titulo {
          margin: 0;
          font-size: 0.9375rem;
          font-weight: 600;
          line-height: 1.3;
          color: var(--titulo);
        }
        .tarjeta-lista-detalle {
          margin: 0.15rem 0 0;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.35;
          color: #656565;
        }
        .tarjeta-lista-cifra {
          flex: none;
          font-size: 0.8125rem;
          font-weight: 500;
          line-height: 1.3;
          color: #656565;
          text-align: right;
        }
        .tarjeta-lista-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.4rem 0.55rem;
          font-size: 0.75rem;
          font-weight: 400;
          line-height: 1.3;
          color: #656565;
        }
        .dark .tarjeta-lista-detalle,
        .dark .tarjeta-lista-cifra,
        .dark .tarjeta-lista-meta { color: rgb(254 253 253 / 0.62); }
        .tarjeta-lista-acciones { margin-top: 0.15rem; }
        .dark .tabla-panel th,
        .dark .tabla-panel td { border-bottom-color: rgb(254 253 253 / 0.1); }
        .dark .tabla-panel th {
          color: #fefdfd;
          background: rgb(254 253 253 / 0.1);
        }
        .dark .tabla-panel tbody tr:hover td { background: rgb(254 253 253 / 0.04); }
        .tabla-panel tr:last-child td { border-bottom: 0; }
        .tabla-panel th.num, .tabla-panel td.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .celda-principal { display: flex; align-items: center; gap: 0.75rem; min-width: 12rem; }
        .celda-principal-img {
          width: 2.5rem;
          height: 2.5rem;
          object-fit: cover;
          border-radius: 4px;
          flex: none;
          background: #f1f1f8;
        }
        .celda-principal-img.es-ancha { width: 4.5rem; height: 2.5rem; }
        .celda-lista-titulo {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          line-height: 1.3;
          color: var(--titulo);
        }
        .celda-lista-detalle {
          display: block;
          margin-top: 0.12rem;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.3;
          color: #656565;
        }
        .dark .celda-lista-detalle { color: rgb(254 253 253 / 0.62); }
        .tabla-estados { display: flex; flex-wrap: wrap; gap: 0.35rem; }
        .estado-lista {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.18rem 0.55rem 0.18rem 0.45rem;
          border-radius: 999px;
          background: #f1f1f8;
          color: #656565;
          font-size: 0.75rem;
          font-weight: 500;
          line-height: 1.2;
          white-space: nowrap;
        }
        .estado-lista::before {
          content: "";
          width: 0.38rem;
          height: 0.38rem;
          border-radius: 999px;
          background: currentColor;
          flex: none;
        }
        .estado-lista.es-activo {
          background: #e8f6ee;
          color: #1b7f4e;
        }
        .estado-lista.es-espera {
          background: #fff6d8;
          color: #8a5a00;
        }
        .estado-lista.es-atencion {
          background: #fff0f5;
          color: var(--color-magenta);
        }
        .dark .estado-lista { background: rgb(254 253 253 / 0.06); color: rgb(254 253 253 / 0.62); }
        .dark .estado-lista.es-activo {
          background: rgb(46 160 98 / 0.18);
          color: #8ed4ae;
        }
        .dark .estado-lista.es-espera {
          background: rgb(214 168 40 / 0.18);
          color: #f0d078;
        }
        .dark .estado-lista.es-atencion {
          background: color-mix(in srgb, var(--color-magenta) 16%, transparent);
          color: var(--color-magenta);
        }
        .tabla-acciones { display: flex; justify-content: flex-end; align-items: center; gap: 0.1rem; }
        .tabla-acciones form { display: flex; }
        .accion-tabla {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          min-width: 2rem;
          height: 2rem;
          padding: 0;
          border: 0;
          border-radius: 999px;
          background: transparent;
          color: #656565;
          font: inherit;
          font-size: 0.75rem;
          font-weight: 500;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .dark .accion-tabla { color: rgb(254 253 253 / 0.7); }
        .accion-tabla:hover {
          background: #f1f1f8;
          color: var(--titulo);
        }
        .dark .accion-tabla:hover { background: rgb(254 253 253 / 0.08); color: var(--claro, #fff); }
        .accion-tabla:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 2px;
        }
        .accion-tabla.es-peligro,
        .accion-tabla.es-exito { color: #656565; }
        .accion-tabla.es-peligro:hover { background: #fff0f5; color: var(--color-magenta); }
        .accion-tabla.es-exito:hover { background: #f1f1f8; color: var(--color-marino); }
        .icono-accion-svg { width: 1.05rem; height: 1.05rem; flex: none; }
        .accion-tabla-texto { display: none; }
        .zona-contenido {
          padding: 1rem 0.75rem 2rem;
          overflow-x: clip;
        }
        .marco-modulo {
          background: transparent;
          border: 0;
          padding: 0;
        }
        .dark .marco-modulo {
          background: transparent;
          border: 0;
          box-shadow: none;
        }
        .marco-modulo .tabla-panel {
          background: transparent;
          border: 0;
        }
        .marco-modulo .tabla-marco {
          margin-top: 1.5rem;
          overflow-x: auto;
        }
        .marco-modulo .ficha {
          background: #ffffff;
          border: 0;
        }
        .marco-modulo section.bg-superficie,
        .marco-modulo form.bg-superficie,
        .marco-modulo p.border {
          border-color: transparent;
        }
        .dark .marco-modulo .ficha {
          background: var(--superficie);
          border-color: rgb(254 253 253 / 0.12);
        }
        @media (min-width: 768px) {
          body:has(.marco-panel) { height: 100%; overflow: hidden; }
          .marco-panel { display: flex; height: 100%; min-height: 0; overflow: hidden; }
          .barra-panel {
            position: sticky;
            top: 0;
            display: flex;
            flex-direction: column;
            width: 17rem;
            height: 100%;
            flex: none;
            overflow: hidden;
          }
          .barra-escritorio { display: flex; flex: 1; flex-direction: column; min-height: 0; overflow: hidden; }
          .barra-escritorio > .nav-panel { flex: 1 1 auto; min-height: 0; overflow-y: auto; }
          .barra-panel-pie { flex: none; }
          .barra-movil { display: none; }
          .zona-panel { flex: 1; min-width: 0; height: 100%; min-height: 0; overflow: auto; }
          .barra-bienvenida { padding: 1rem 2rem; }
          .barra-bienvenida p { font-size: 1rem; }
          .zona-contenido { padding: 1.75rem 2rem 2.75rem; }
          .marco-modulo { padding: 0; }
        }
      `}</style>
      <aside className="barra-panel">
        <div className="barra-panel-cabecera barra-movil">
          <Link href="/admin" aria-label="Inicio del panel" className="min-w-0">
            <Logo claro logoContrasteUrl={marca.logoContrasteUrl} />
          </Link>
          <MenuPanelMovil logoContrasteUrl={marca.logoContrasteUrl} pendientes={pendientes} />
        </div>
        <div className="barra-escritorio">
          <div className="barra-panel-cabecera">
            <Link href="/admin" aria-label="Inicio del panel" className="min-w-0">
              <Logo claro logoContrasteUrl={marca.logoContrasteUrl} />
            </Link>
          </div>
          <NavegacionPanel pendientes={pendientes} />
          <div className="barra-panel-pie">
            <PiePanel />
          </div>
        </div>
      </aside>
      <div className="zona-panel">
        <header className="barra-bienvenida">
          <p className="text-texto">
            Bienvenido, <span className="font-medium text-titulo">{nombreVisible}</span>
          </p>
          <div className="flex items-center gap-3">
            <BotonTema />
            <Link href="/admin/configuracion/cuenta" aria-label="Mi cuenta" title="Mi cuenta" className="rounded-full">
              <Avatar nombre={nombreVisible} fotoUrl={admin?.fotoUrl} tamaño="chico" />
            </Link>
          </div>
        </header>
        <div className="zona-contenido">
          <div className="marco-modulo">{children}</div>
        </div>
      </div>
    </div>
  );
}
