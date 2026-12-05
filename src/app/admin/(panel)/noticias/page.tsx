import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EsqueletoLista } from "@/components/admin/EsqueletoAdmin";
import { cambiarEstadoNoticia, eliminarNoticia } from "@/app/admin/acciones/noticias";
import { AccionEditar, AccionEliminar, AccionPublicar } from "@/components/admin/AccionTabla";
import { CeldaPrincipal, EstadoLista } from "@/components/admin/CeldaLista";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { TablaPaginada } from "@/components/admin/TablaPaginada";
import { CeldaAcciones, FilaLista, TarjetaLista } from "@/components/admin/VistasLista";
import { alerta } from "@/components/admin/clases";
import { formatearFecha } from "@/lib/formato";
import { listarNoticiasAdmin, portadaDe } from "@/services/noticias";

export const metadata: Metadata = { title: "Noticias" };

export default function PaginaNoticias({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <Suspense fallback={<EsqueletoLista />}>
      <Listado searchParams={searchParams} />
    </Suspense>
  );
}

async function Listado({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, noticias] = await Promise.all([searchParams, listarNoticiasAdmin()]);

  return (
    <div>
      <EncabezadoAdmin
        titulo="Noticias"
        descripcion={`${noticias.length} en total, incluidos los borradores.`}
        accion={
          <span className="flex flex-wrap gap-2">
            <Link href="/admin/noticias/carrusel" className="boton-borde" style={{ textDecoration: "none" }}>
              Hero
            </Link>
            <Link href="/admin/noticias/nueva" className="boton">
              Nueva nota
            </Link>
          </span>
        }
      />

      {error && (
        <p role="alert" className={`mt-6 ${alerta}`}>
          {error}
        </p>
      )}

      {noticias.length === 0 ? (
        <p className="mt-8 text-texto/70">Todavía no hay noticias.</p>
      ) : (
        <TablaPaginada
          claveVista="noticias"
          placeholderBusqueda="Buscar nota"
          textos={noticias.map((noticia) =>
            [noticia.titulo, noticia.autor, noticia.estado === "PUBLICADO" ? "Publicado" : "Borrador"].join(" "),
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
          filas={noticias.map((noticia) => {
            const publicado = noticia.estado === "PUBLICADO";
            return (
              <FilaLista key={noticia.id} href={`/admin/noticias/${noticia.id}`}>
                <CeldaPrincipal
                  titulo={noticia.titulo}
                  detalle={noticia.patrocinado ? "Contenido patrocinado" : noticia.autor}
                  imagen={portadaDe(noticia.imagenes)}
                  imagenAncha
                />
                <td className="dato">{formatearFecha(noticia.fechaPublicacion)}</td>
                <td>
                  <EstadoLista tono={publicado ? "activo" : "neutro"}>
                    {publicado ? "Publicado" : "Borrador"}
                  </EstadoLista>
                </td>
                <CeldaAcciones>
                  <AccionEditar href={`/admin/noticias/${noticia.id}`} />
                  <AccionPublicar accion={cambiarEstadoNoticia} id={noticia.id} publicado={publicado} />
                  <AccionEliminar accion={eliminarNoticia} id={noticia.id} nombre={noticia.titulo} />
                </CeldaAcciones>
              </FilaLista>
            );
          })}
          tarjetas={noticias.map((noticia) => {
            const publicado = noticia.estado === "PUBLICADO";
            return (
              <TarjetaLista
                key={noticia.id}
                href={`/admin/noticias/${noticia.id}`}
                titulo={noticia.titulo}
                detalle={noticia.patrocinado ? "Contenido patrocinado" : noticia.autor}
                cifra={formatearFecha(noticia.fechaPublicacion)}
                meta={
                  <EstadoLista tono={publicado ? "activo" : "neutro"}>
                    {publicado ? "Publicado" : "Borrador"}
                  </EstadoLista>
                }
                acciones={
                  <>
                    <AccionEditar href={`/admin/noticias/${noticia.id}`} />
                    <AccionPublicar accion={cambiarEstadoNoticia} id={noticia.id} publicado={publicado} />
                    <AccionEliminar accion={eliminarNoticia} id={noticia.id} nombre={noticia.titulo} />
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
