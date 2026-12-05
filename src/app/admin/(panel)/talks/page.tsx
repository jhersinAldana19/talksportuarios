import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EsqueletoLista } from "@/components/admin/EsqueletoAdmin";
import { cambiarEstadoTalk, eliminarTalk } from "@/app/admin/actions";
import { AccionEditar, AccionEliminar, AccionPublicar } from "@/components/admin/AccionTabla";
import { CeldaPrincipal, EstadoLista } from "@/components/admin/CeldaLista";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { TablaPaginada } from "@/components/admin/TablaPaginada";
import { CeldaAcciones, FilaLista, TarjetaLista } from "@/components/admin/VistasLista";
import { alerta } from "@/components/admin/clases";
import { etiquetaSerieEdicion, formatearFecha } from "@/lib/formato";
import { listarTalksAdmin } from "@/services/talks";

export const metadata: Metadata = { title: "Talks" };

export default function PaginaTalks({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <Suspense fallback={<EsqueletoLista />}>
      <Listado searchParams={searchParams} />
    </Suspense>
  );
}

async function Listado({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, talks] = await Promise.all([searchParams, listarTalksAdmin()]);

  return (
    <div>
      <EncabezadoAdmin
        titulo="Talks"
        descripcion={`${talks.length} en total, incluidos los borradores.`}
        accion={
          <Link href="/admin/talks/nuevo" className="boton">
            Nuevo Talk
          </Link>
        }
      />

      {error && (
        <p role="alert" className={`mt-6 ${alerta}`}>
          {error}
        </p>
      )}

      {talks.length === 0 ? (
        <p className="mt-8 text-texto/70">Todavía no hay Talks.</p>
      ) : (
        <TablaPaginada
          claveVista="talks"
          placeholderBusqueda="Buscar Talk"
          textos={talks.map((talk) =>
            [
              talk.titulo,
              etiquetaSerieEdicion(talk.serie, talk.edicion),
              talk.estado === "PUBLICADO" ? "Publicado" : "Borrador",
              ...talk.invitados.map((invitado) => invitado.nombre),
            ].join(" "),
          )}
          encabezado={
            <tr>
              <th>Título</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th className="num">Visitas</th>
              <th className="num">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          }
          filas={talks.map((talk) => {
            const publicado = talk.estado === "PUBLICADO";
            return (
              <FilaLista key={talk.id} href={`/admin/talks/${talk.id}`}>
                <CeldaPrincipal
                  titulo={talk.titulo}
                  detalle={etiquetaSerieEdicion(talk.serie, talk.edicion)}
                  imagen={`https://i.ytimg.com/vi/${talk.youtubeId}/hqdefault.jpg`}
                  imagenAncha
                />
                <td className="dato">{formatearFecha(talk.fechaPublicacion)}</td>
                <td>
                  <div className="tabla-estados">
                    <EstadoLista tono={publicado ? "activo" : "neutro"}>
                      {publicado ? "Publicado" : "Borrador"}
                    </EstadoLista>
                    {talk.patrocinado ? <EstadoLista tono="atencion">Patrocinado</EstadoLista> : null}
                  </div>
                </td>
                <td className="num">{talk.visitas.toLocaleString("es-PE")}</td>
                <CeldaAcciones>
                  <AccionEditar href={`/admin/talks/${talk.id}`} />
                  <AccionPublicar accion={cambiarEstadoTalk} id={talk.id} publicado={publicado} />
                  <AccionEliminar accion={eliminarTalk} id={talk.id} nombre={talk.titulo} />
                </CeldaAcciones>
              </FilaLista>
            );
          })}
          tarjetas={talks.map((talk) => {
            const publicado = talk.estado === "PUBLICADO";
            return (
              <TarjetaLista
                key={talk.id}
                href={`/admin/talks/${talk.id}`}
                titulo={talk.titulo}
                detalle={etiquetaSerieEdicion(talk.serie, talk.edicion)}
                cifra={`${talk.visitas.toLocaleString("es-PE")} visitas`}
                meta={
                  <>
                    <span>{formatearFecha(talk.fechaPublicacion)}</span>
                    <EstadoLista tono={publicado ? "activo" : "neutro"}>
                      {publicado ? "Publicado" : "Borrador"}
                    </EstadoLista>
                    {talk.patrocinado ? <EstadoLista tono="atencion">Patrocinado</EstadoLista> : null}
                  </>
                }
                acciones={
                  <>
                    <AccionEditar href={`/admin/talks/${talk.id}`} />
                    <AccionPublicar accion={cambiarEstadoTalk} id={talk.id} publicado={publicado} />
                    <AccionEliminar accion={eliminarTalk} id={talk.id} nombre={talk.titulo} />
                  </>
                }
              />
            );
          })}
        />
      )}
    </div>
  );
}
