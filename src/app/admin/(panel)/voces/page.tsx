import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cambiarEstadoArticulo, eliminarArticulo } from "@/app/admin/acciones/articulos";
import { EsqueletoLista } from "@/components/admin/EsqueletoAdmin";
import { AccionEditar, AccionEliminar, AccionPublicar } from "@/components/admin/AccionTabla";
import { CeldaPrincipal, EstadoLista } from "@/components/admin/CeldaLista";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { TablaPaginada } from "@/components/admin/TablaPaginada";
import { CeldaAcciones, FilaLista, TarjetaLista } from "@/components/admin/VistasLista";
import { alerta } from "@/components/admin/clases";
import { formatearFecha } from "@/lib/formato";
import { listarArticulosAdmin, portadaDe } from "@/services/articulos";

export const metadata: Metadata = { title: "Voces del sector" };

export default function PaginaVocesAdmin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <Suspense fallback={<EsqueletoLista />}>
      <Listado searchParams={searchParams} />
    </Suspense>
  );
}

async function Listado({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, articulos] = await Promise.all([searchParams, listarArticulosAdmin()]);

  return (
    <div>
      <EncabezadoAdmin
        titulo="Voces del sector"
        descripcion={`${articulos.length} en total, incluidos los borradores.`}
        accion={
          <Link href="/admin/voces/nueva" className="boton">
            Nuevo artículo
          </Link>
        }
      />

      {error && (
        <p role="alert" className={`mt-6 ${alerta}`}>
          {error}
        </p>
      )}

      {articulos.length === 0 ? (
        <p className="mt-8 text-texto/70">Todavía no hay artículos.</p>
      ) : (
        <TablaPaginada
          claveVista="voces"
          placeholderBusqueda="Buscar artículo"
          textos={articulos.map((articulo) =>
            [articulo.titulo, articulo.autor, articulo.estado === "PUBLICADO" ? "Publicado" : "Borrador"].join(" "),
          )}
          encabezado={
            <tr>
              <th>Título</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th className="num">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          }
          filas={articulos.map((articulo) => {
            const publicado = articulo.estado === "PUBLICADO";
            return (
              <FilaLista key={articulo.id} href={`/admin/voces/${articulo.id}`}>
                <CeldaPrincipal
                  titulo={articulo.titulo}
                  detalle={articulo.patrocinado ? "Contenido patrocinado" : articulo.autor}
                  imagen={portadaDe(articulo.imagenes)}
                  imagenAncha
                />
                <td className="dato">{formatearFecha(articulo.fechaPublicacion)}</td>
                <td>
                  <EstadoLista tono={publicado ? "activo" : "neutro"}>
                    {publicado ? "Publicado" : "Borrador"}
                  </EstadoLista>
                </td>
                <CeldaAcciones>
                  <AccionEditar href={`/admin/voces/${articulo.id}`} />
                  <AccionPublicar accion={cambiarEstadoArticulo} id={articulo.id} publicado={publicado} />
                  <AccionEliminar accion={eliminarArticulo} id={articulo.id} nombre={articulo.titulo} />
                </CeldaAcciones>
              </FilaLista>
            );
          })}
          tarjetas={articulos.map((articulo) => {
            const publicado = articulo.estado === "PUBLICADO";
            return (
              <TarjetaLista
                key={articulo.id}
                href={`/admin/voces/${articulo.id}`}
                titulo={articulo.titulo}
                detalle={articulo.patrocinado ? "Contenido patrocinado" : articulo.autor}
                cifra={formatearFecha(articulo.fechaPublicacion)}
                meta={
                  <EstadoLista tono={publicado ? "activo" : "neutro"}>
                    {publicado ? "Publicado" : "Borrador"}
                  </EstadoLista>
                }
                acciones={
                  <>
                    <AccionEditar href={`/admin/voces/${articulo.id}`} />
                    <AccionPublicar accion={cambiarEstadoArticulo} id={articulo.id} publicado={publicado} />
                    <AccionEliminar accion={eliminarArticulo} id={articulo.id} nombre={articulo.titulo} />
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
