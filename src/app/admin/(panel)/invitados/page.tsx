import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EsqueletoLista } from "@/components/admin/EsqueletoAdmin";
import { eliminarInvitado } from "@/app/admin/acciones/invitados";
import { AccionEditar, AccionEliminar } from "@/components/admin/AccionTabla";
import { Avatar } from "@/components/admin/Avatar";
import { CeldaPrincipal } from "@/components/admin/CeldaLista";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { TablaPaginada } from "@/components/admin/TablaPaginada";
import { CeldaAcciones, FilaLista, TarjetaLista } from "@/components/admin/VistasLista";
import { alerta } from "@/components/admin/clases";
import { listarInvitadosAdmin } from "@/services/invitados";

export const metadata: Metadata = { title: "Invitados" };

export default function PaginaInvitados({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <Suspense fallback={<EsqueletoLista />}>
      <Listado searchParams={searchParams} />
    </Suspense>
  );
}

async function Listado({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, invitados] = await Promise.all([searchParams, listarInvitadosAdmin()]);

  return (
    <div>
      <EncabezadoAdmin
        titulo="Invitados"
        descripcion={`${invitados.length} en total. Editar uno actualiza los Talks y eventos donde aparece.`}
        accion={
          <Link href="/admin/invitados/nuevo" className="boton">
            Nuevo invitado
          </Link>
        }
      />

      {error && (
        <p role="alert" className={`mt-6 ${alerta}`}>
          {error}
        </p>
      )}

      {invitados.length === 0 ? (
        <p className="mt-8 text-texto/70">Todavía no hay invitados.</p>
      ) : (
        <TablaPaginada
          claveVista="invitados"
          placeholderBusqueda="Buscar invitado"
          textos={invitados.map((invitado) =>
            [invitado.nombre, invitado.cargo, invitado.empresa].filter(Boolean).join(" "),
          )}
          encabezado={
            <tr>
              <th>Nombre</th>
              <th className="num">Talks</th>
              <th className="num">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          }
          filas={invitados.map((invitado) => (
            <FilaLista key={invitado.id} href={`/admin/invitados/${invitado.id}`}>
              <CeldaPrincipal
                titulo={invitado.nombre}
                detalle={[invitado.cargo, invitado.empresa].filter(Boolean).join(" · ") || undefined}
                avatar={<Avatar nombre={invitado.nombre} fotoUrl={invitado.fotoUrl} tamaño="chico" />}
              />
              <td className="num">{invitado.talks}</td>
              <CeldaAcciones>
                <AccionEditar href={`/admin/invitados/${invitado.id}`} />
                <AccionEliminar accion={eliminarInvitado} id={invitado.id} nombre={invitado.nombre} />
              </CeldaAcciones>
            </FilaLista>
          ))}
          tarjetas={invitados.map((invitado) => (
            <TarjetaLista
              key={invitado.id}
              href={`/admin/invitados/${invitado.id}`}
              titulo={invitado.nombre}
              detalle={[invitado.cargo, invitado.empresa].filter(Boolean).join(" · ") || undefined}
              cifra={invitado.talks === 1 ? "1 Talk" : `${invitado.talks} Talks`}
              avatar={<Avatar nombre={invitado.nombre} fotoUrl={invitado.fotoUrl} tamaño="chico" />}
              acciones={
                <>
                  <AccionEditar href={`/admin/invitados/${invitado.id}`} />
                  <AccionEliminar accion={eliminarInvitado} id={invitado.id} nombre={invitado.nombre} />
                </>
              }
            />
          ))}
        />
      )}
    </div>
  );
}
