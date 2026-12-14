"use client";

import Link from "next/link";
import { useActionState } from "react";
import { guardarNoticia } from "@/app/admin/acciones/noticias";
import { CampoImagenes } from "@/components/admin/CampoImagen";
import { alerta, ayuda, campo, campoFecha, etiqueta, enviar } from "@/components/admin/clases";
import { SelectorMarca } from "@/components/SelectorMarca";
import type { EstadoFormulario } from "@/lib/formulario";

export type ValoresNoticia = {
  id?: string;
  titulo: string;
  slug: string;
  extracto: string;
  contenido: string;
  fecha: string;
  autor: string;
  estado: "BORRADOR" | "PUBLICADO";
  patrocinado: boolean;
  imagenes: { url: string; esPortada: boolean; leyenda: string; alt: string }[];
};

function idFoto(url: string) {
  return url.match(/^\/imagenes\/([a-z0-9]{20,40})\.webp$/)?.[1] ?? "";
}

const vacio: EstadoFormulario = {};

export function FormularioNoticia({ noticia }: { noticia: ValoresNoticia }) {
  const [estado, accion, pendiente] = useActionState(guardarNoticia, vacio);
  const portada = noticia.imagenes.find((img) => img.esPortada)?.url ?? noticia.imagenes[0]?.url ?? "";

  return (
    <form action={accion} className="noticia-form mt-6">
      <style>{`
        .noticia-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .noticia-seccion {
          background: var(--superficie);
          border: 1px solid var(--borde);
          border-radius: 3px;
          padding: 1.25rem 1.35rem 1.4rem;
        }
        .noticia-seccion h2 {
          margin: 0 0 1rem;
          font-size: 1.375rem;
          font-weight: 600;
          line-height: 1.25;
          color: var(--titulo);
        }
        .noticia-fila { display: grid; gap: 0.9rem 1rem; }
        .noticia-fotos { display: grid; gap: 0.85rem; }
        .noticia-foto {
          display: grid;
          grid-template-columns: 7.5rem minmax(0, 1fr);
          gap: 0.85rem;
          align-items: start;
          padding-top: 0.85rem;
          border-top: 1px solid #e4e4e4;
        }
        .noticia-foto img { width: 7.5rem; height: 5rem; object-fit: cover; border-radius: 3px; }
        .noticia-foto label { display: flex; align-items: center; gap: 0.4rem; font-size: 0.875rem; }
        .noticia-foto-textos { display: flex; flex-direction: column; gap: 0.55rem; min-width: 0; }
        @media (min-width: 720px) {
          .noticia-fila.duo { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
          .noticia-fila.fecha { grid-template-columns: 11rem minmax(0, 18rem) auto; align-items: end; }
        }
      `}</style>

      {noticia.id ? <input type="hidden" name="id" value={noticia.id} /> : null}
      {estado.error ? (
        <p role="alert" className={alerta}>
          {estado.error}
        </p>
      ) : null}

      <section className="noticia-seccion">
        <h2>La nota</h2>
        <div className="noticia-fila duo">
          <label className="block">
            <span className={etiqueta}>Título</span>
            <input
              name="titulo"
              required
              defaultValue={noticia.titulo}
              placeholder="Talks Portuarios visitó la Base Naval del Perú"
              className={campo}
            />
          </label>
          <label className="block">
            <span className={etiqueta}>Dirección</span>
            <input name="slug" defaultValue={noticia.slug} className={campo} placeholder="visita-base-naval-del-peru" />
          </label>
        </div>
        <div className="noticia-fila fecha" style={{ marginTop: "0.9rem" }}>
          <label className="block">
            <span className={etiqueta}>Fecha</span>
            <input name="fecha" type="date" required defaultValue={noticia.fecha} className={campoFecha} />
          </label>
          <label className="block">
            <span className={etiqueta}>Autor</span>
            <input name="autor" defaultValue={noticia.autor} placeholder="Talks Portuarios" className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>Estado</span>
            <SelectorMarca
              nombre="estado"
              etiqueta="Estado"
              valorInicial={noticia.estado}
              opciones={[
                { valor: "BORRADOR", texto: "Borrador" },
                { valor: "PUBLICADO", texto: "Publicado" },
              ]}
            />
          </label>
        </div>
        <label className="mt-4 block">
          <span className={etiqueta}>Extracto</span>
          <textarea
            name="extracto"
            rows={2}
            defaultValue={noticia.extracto}
            placeholder="El 29 de noviembre, 23 jóvenes recorrieron la Base Naval y subieron al BAP Aguirre."
            className={campo}
          />
          <span className={ayuda}>Una o dos frases para el inicio y el listado. Si lo dejas vacío, se usa el primer párrafo.</span>
        </label>
        <label className="mt-4 block">
          <span className={etiqueta}>Texto</span>
          <textarea
            name="contenido"
            required
            rows={12}
            defaultValue={noticia.contenido}
            placeholder={"Primer párrafo de la nota.\n\nSegundo párrafo, separado por una línea en blanco."}
            className={campo}
          />
          <span className={ayuda}>Separa los párrafos con una línea en blanco.</span>
        </label>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" name="patrocinado" defaultChecked={noticia.patrocinado} />
          Contenido patrocinado
        </label>
      </section>

      <section className="noticia-seccion">
        <h2>Fotos</h2>
        <p className={ayuda}>
          La portada abre la galería de la nota. La leyenda se ve debajo de la foto; si el texto alternativo queda vacío, se usa la leyenda. Las fotos nuevas se guardan sin leyenda: vuelve a editar la nota para escribirla. El hero de Noticias usa otras imágenes, las del{" "}
          <Link href="/admin/noticias/carrusel" className="font-medium text-magenta">
            hero
          </Link>
          .
        </p>
        {noticia.imagenes.length > 0 ? (
          <div className="noticia-fotos" style={{ marginTop: "0.9rem" }}>
            {noticia.imagenes.map((img) => {
              const id = idFoto(img.url);
              return (
                <div key={img.url} className="noticia-foto">
                  <input type="hidden" name="imagenUrl" value={img.url} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" />
                  <div className="noticia-foto-textos">
                    <div className="flex flex-col gap-2">
                      <label>
                        <input type="radio" name="portada" value={img.url} defaultChecked={img.url === portada} />
                        Portada
                      </label>
                      <label>
                        <input type="checkbox" name="quitar" value={img.url} />
                        Quitar
                      </label>
                    </div>
                    {id ? (
                      <>
                        <label className="block">
                          <span className={etiqueta}>Leyenda</span>
                          <input name={`leyenda_${id}`} defaultValue={img.leyenda} maxLength={300} className={campo} />
                        </label>
                        <label className="block">
                          <span className={etiqueta}>Texto alternativo</span>
                          <input
                            name={`alt_${id}`}
                            defaultValue={img.alt}
                            maxLength={180}
                            placeholder="Si queda vacío, se usa la leyenda"
                            className={campo}
                          />
                        </label>
                      </>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
        <div className="mt-4">
          <CampoImagenes name="fotos" titulo="Agregar fotos" />
        </div>
      </section>

      <button type="submit" disabled={pendiente} className={enviar} style={{ alignSelf: "flex-start" }}>
        {pendiente ? "Guardando…" : "Guardar nota"}
      </button>
    </form>
  );
}
