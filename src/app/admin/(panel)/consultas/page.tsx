import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoLista } from "@/components/admin/EsqueletoAdmin";
import { eliminarConsulta, marcarConsulta } from "@/app/admin/acciones/consultas";
import { EstadoLista } from "@/components/admin/CeldaLista";
import { EliminarConsulta } from "@/components/admin/EliminarConsulta";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { alerta } from "@/components/admin/clases";
import { ETIQUETA_MOTIVO } from "@/lib/consultas";
import { formatearFechaHora } from "@/lib/formato";
import { listarConsultasAdmin } from "@/services/consultas";

export const metadata: Metadata = { title: "Consultas" };

const FILTROS = [
  { id: "pendientes", texto: "Pendientes" },
  { id: "atendidas", texto: "Atendidas" },
  { id: "todas", texto: "Todas" },
] as const;

type Filtro = (typeof FILTROS)[number]["id"];

function filtroDe(valor: string | undefined): Filtro {
  if (valor === "atendidas" || valor === "todas") return valor;
  return "pendientes";
}

export default function PaginaConsultas({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<EsqueletoLista />}>
      <Listado searchParams={searchParams} />
    </Suspense>
  );
}

async function Listado({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; error?: string }>;
}) {
  const { estado, error } = await searchParams;
  const filtro = filtroDe(estado);
  const consultas = await listarConsultasAdmin(filtro);
  const vacio =
    filtro === "atendidas"
      ? "No hay consultas atendidas."
      : filtro === "todas"
        ? "Todavía no llega ningún mensaje."
        : "No hay consultas pendientes.";

  return (
    <div>
      <style>{`
        .consultas-filtros { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 1.25rem; }
        .consultas-filtro {
          border: 1px solid #ddddef;
          background: #ffffff;
          color: var(--titulo);
          font: inherit;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.25;
          padding: 0.4rem 0.85rem;
          border-radius: 3px;
          text-decoration: none;
        }
        .consultas-filtro:hover { border-color: #252875; }
        .consultas-filtro[aria-current="page"] { background: #252875; border-color: #252875; color: #ffffff; }
        .consultas-filtro:focus-visible { outline: 2px solid #252875; outline-offset: 2px; }
        .consultas-lista { display: flex; flex-direction: column; gap: 0.85rem; margin-top: 1.15rem; }
        .consulta {
          background: #ffffff;
          border: 1px solid #ddddef;
          border-radius: 8px;
          padding: 1.15rem 1.2rem 1rem;
        }
        .dark .consulta { background: var(--superficie); border-color: rgb(254 253 253 / 0.12); }
        .consulta-cabecera { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
        .consulta-nombre { margin: 0; font-size: 0.9375rem; font-weight: 600; color: var(--titulo); }
        .consulta-empresa { font-weight: 500; color: #656565; }
        .consulta-meta { margin: 0.3rem 0 0; font-size: 0.8125rem; color: #656565; }
        .consulta-mensaje { margin: 0.85rem 0 0; white-space: pre-wrap; font-size: 0.9375rem; line-height: 1.5; color: var(--texto); }
        .consulta-pie {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem 1rem;
          margin-top: 1rem;
          padding-top: 0.85rem;
          border-top: 1px solid #e4e4e4;
        }
        .consulta-medios { display: flex; flex-wrap: wrap; gap: 0.85rem 1.25rem; font-size: 0.875rem; }
        .consulta-medios a { color: var(--titulo); font-weight: 500; text-decoration: none; }
        .consulta-medios a:hover { color: var(--color-magenta); }
        .consulta-acciones { display: flex; align-items: center; gap: 0.35rem; }
        .consulta-acciones form { display: flex; }
        .consulta-marcar { padding: 0.45rem 0.9rem; }
      `}</style>
      <EncabezadoAdmin
        titulo="Consultas"
        descripcion="Mensajes enviados desde la página de contacto."
      />
      <nav className="consultas-filtros" aria-label="Estado de las consultas">
        {FILTROS.map((item) => (
          <a
            key={item.id}
            href={item.id === "pendientes" ? "/admin/consultas" : `/admin/consultas?estado=${item.id}`}
            className="consultas-filtro"
            aria-current={item.id === filtro ? "page" : undefined}
          >
            {item.texto}
          </a>
        ))}
      </nav>
      {error ? (
        <p role="alert" className={`mt-4 ${alerta}`}>
          {error}
        </p>
      ) : null}
      {consultas.length === 0 ? (
        <p className="mt-8 text-texto/70">{vacio}</p>
      ) : (
        <ul className="consultas-lista">
          {consultas.map((consulta) => {
            const atendida = consulta.estado === "ATENDIDA";
            const meta = [
              formatearFechaHora(consulta.createdAt),
              consulta.pais,
              ETIQUETA_MOTIVO[consulta.motivo],
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={consulta.id} className="consulta">
                <div className="consulta-cabecera">
                  <div className="min-w-0">
                    <h2 className="consulta-nombre">
                      {consulta.nombre}
                      {consulta.empresa ? <span className="consulta-empresa"> · {consulta.empresa}</span> : null}
                    </h2>
                    <p className="consulta-meta">{meta}</p>
                  </div>
                  <EstadoLista tono={atendida ? "activo" : "espera"}>
                    {atendida ? "Atendida" : "Pendiente"}
                  </EstadoLista>
                </div>
                <p className="consulta-mensaje">{consulta.mensaje}</p>
                <div className="consulta-pie">
                  <div className="consulta-medios">
                    <a href={`mailto:${consulta.email}`}>{consulta.email}</a>
                    {consulta.telefono ? <a href={`tel:${consulta.telefono.replace(/\s/g, "")}`}>{consulta.telefono}</a> : null}
                  </div>
                  <div className="consulta-acciones">
                    <form action={marcarConsulta}>
                      <input type="hidden" name="id" value={consulta.id} />
                      <input type="hidden" name="filtro" value={filtro} />
                      <input type="hidden" name="estado" value={atendida ? "PENDIENTE" : "ATENDIDA"} />
                      <button type="submit" className="boton consulta-marcar">
                        {atendida ? "Marcar pendiente" : "Marcar atendida"}
                      </button>
                    </form>
                    <EliminarConsulta
                      accion={eliminarConsulta}
                      id={consulta.id}
                      nombre={consulta.nombre}
                      filtro={filtro}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
