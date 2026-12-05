import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoLista } from "@/components/admin/EsqueletoAdmin";
import { FormularioUsuario } from "@/components/admin/FormularioUsuario";
import { AccionEditar } from "@/components/admin/AccionTabla";
import { Avatar } from "@/components/admin/Avatar";
import { TablaPaginada } from "@/components/admin/TablaPaginada";
import { SECCIONES_CONFIGURACION } from "@/components/admin/secciones-configuracion";
import { exigirAdmin } from "@/lib/sesion";
import { listarAdmins } from "@/services/admins";

export const metadata: Metadata = { title: "Acceso al panel" };

const seccion = SECCIONES_CONFIGURACION.find((s) => s.id === "acceso")!;

export default function PaginaAcceso({ searchParams }: PageProps<"/admin/configuracion/acceso">) {
  return (
    <Suspense fallback={<EsqueletoLista />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ ok }, sesion, admins] = await Promise.all([searchParams, exigirAdmin(), listarAdmins()]);

  return (
    <section>
      <p className="max-w-prose text-texto/80">{seccion.descripcion}</p>
      {ok === "editado" && (
        <p
          role="status"
          className="alerta-admin mt-4"
          style={{ color: "var(--titulo)", borderColor: "var(--color-marino)" }}
        >
          Usuario actualizado.
        </p>
      )}

      <section className="mt-8 border border-borde bg-superficie p-5 sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-titulo">Nuevo administrador</h3>
        <FormularioUsuario />
      </section>

      <h3 className="mt-12 text-base font-medium text-titulo">Quién tiene acceso</h3>
      {admins.length === 0 ? (
        <p className="mt-4 text-texto/70">Todavía no hay administradores.</p>
      ) : (
        <TablaPaginada
          encabezado={
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th className="num">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          }
          filas={admins.map((admin) => {
            const esYo = admin.id === sesion.user.id;
            return (
              <tr key={admin.id}>
                <td>
                  <div className="celda-principal">
                    <Avatar nombre={admin.nombre} fotoUrl={admin.fotoUrl} tamaño="chico" />
                    <div className="min-w-0">
                      <span className="celda-lista-titulo">{admin.nombre}</span>
                      {esYo && <span className="celda-lista-detalle">Tú</span>}
                    </div>
                  </div>
                </td>
                <td>{admin.email}</td>
                <td className="num">
                  <div className="tabla-acciones">
                    <AccionEditar href={esYo ? "/admin/configuracion/cuenta" : `/admin/configuracion/acceso/${admin.id}`} />
                  </div>
                </td>
              </tr>
            );
          })}
        />
      )}
    </section>
  );
}
