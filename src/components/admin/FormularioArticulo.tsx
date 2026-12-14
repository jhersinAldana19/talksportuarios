"use client";

import { useActionState } from "react";
import { guardarArticulo } from "@/app/admin/acciones/articulos";
import { CampoImagenes } from "@/components/admin/CampoImagen";
import { alerta, ayuda, campo, campoFecha, etiqueta, enviar } from "@/components/admin/clases";
import { SelectorMarca } from "@/components/SelectorMarca";
import type { EstadoFormulario } from "@/lib/formulario";

export type ValoresArticulo = {
  id?: string;
  titulo: string;
  slug: string;
  extracto: string;
  contenido: string;
  fecha: string;
  autor: string;
  estado: "BORRADOR" | "PUBLICADO";
  patrocinado: boolean;
  imagenes: { url: string; esPortada: boolean }[];
};

const vacio: EstadoFormulario = {};

export function FormularioArticulo({ articulo }: { articulo: ValoresArticulo }) {
  const [estado, accion, pendiente] = useActionState(guardarArticulo, vacio);
  const portada = articulo.imagenes.find((img) => img.esPortada)?.url ?? articulo.imagenes[0]?.url ?? "";

  return (
    <form action={accion} className="articulo-form mt-6">
      <style>{`
        .articulo-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .articulo-seccion {
          background: var(--superficie);
          border: 1px solid var(--borde);
          border-radius: 3px;
          padding: 1.25rem 1.35rem 1.4rem;
        }
        .articulo-seccion h2 {
          margin: 0 0 1rem;
          font-size: 1.375rem;
          font-weight: 600;
          line-height: 1.25;
          color: var(--titulo);
        }
        .articulo-fila { display: grid; gap: 0.9rem 1rem; }
        .articulo-fotos { display: grid; gap: 0.85rem; }
        .articulo-foto {
          display: grid;
          grid-template-columns: 7.5rem minmax(0, 1fr);
          gap: 0.85rem;
          align-items: center;
          padding-top: 0.85rem;
          border-top: 1px solid #e4e4e4;
        }
        .articulo-foto img { width: 7.5rem; height: 5rem; object-fit: cover; border-radius: 3px; }
        .articulo-foto label { display: flex; align-items: center; gap: 0.4rem; font-size: 0.875rem; }
        @media (min-width: 720px) {
          .articulo-fila.duo { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
          .articulo-fila.fecha { grid-template-columns: 11rem minmax(0, 18rem) auto; align-items: end; }
          .articulo-fotos { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      {articulo.id ? <input type="hidden" name="id" value={articulo.id} /> : null}
      {estado.error ? (
        <p role="alert" className={alerta}>
          {estado.error}
        </p>
      ) : null}

      <section className="articulo-seccion">
        <h2>El artículo</h2>
        <div className="articulo-fila duo">
          <label className="block">
            <span className={etiqueta}>Título</span>
            <input name="titulo" required defaultValue={articulo.titulo} className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>Dirección</span>
            <input name="slug" defaultValue={articulo.slug} className={campo} placeholder="monitoreo-de-activos-portuarios" />
          </label>
        </div>
        <div className="articulo-fila fecha" style={{ marginTop: "0.9rem" }}>
          <label className="block">
            <span className={etiqueta}>Fecha</span>
            <input name="fecha" type="date" required defaultValue={articulo.fecha} className={campoFecha} />
          </label>
          <label className="block">
            <span className={etiqueta}>Autor</span>
            <input name="autor" defaultValue={articulo.autor} placeholder="Talks Portuarios" className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>Estado</span>
            <SelectorMarca
              nombre="estado"
              etiqueta="Estado"
              valorInicial={articulo.estado}
              opciones={[
                { valor: "BORRADOR", texto: "Borrador" },
                { valor: "PUBLICADO", texto: "Publicado" },
              ]}
            />
          </label>
        </div>
        <label className="mt-4 block">
          <span className={etiqueta}>Extracto</span>
          <textarea name="extracto" rows={2} defaultValue={articulo.extracto} className={campo} />
          <span className={ayuda}>Una o dos frases para el listado. Si lo dejas vacío, se usa el primer párrafo.</span>
        </label>
        <label className="mt-4 block">
          <span className={etiqueta}>Texto</span>
          <textarea
            name="contenido"
            required
            rows={18}
            defaultValue={articulo.contenido}
            className={campo}
            placeholder={"Primer párrafo.\n\n## Subtítulo\n\n- Un punto de la lista\n- Otro punto"}
          />
          <span className={ayuda}>
            Separa los párrafos con una línea en blanco. Una línea que empieza con ## es un subtítulo. Varias líneas
            seguidas que empiezan con - forman una lista. Varias que empiezan con 1. 2. 3. forman pasos.
          </span>
        </label>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" name="patrocinado" defaultChecked={articulo.patrocinado} />
          Contenido patrocinado
        </label>
      </section>

      <section className="articulo-seccion">
        <h2>Foto</h2>
        <p className={ayuda}>Al menos una. La portada es la imagen grande del artículo. Mejor horizontal, de 1600 px o más.</p>
        {articulo.imagenes.length > 0 ? (
          <div className="articulo-fotos" style={{ marginTop: "0.9rem" }}>
            {articulo.imagenes.map((img) => (
              <div key={img.url} className="articulo-foto">
                <input type="hidden" name="imagenUrl" value={img.url} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" />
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
              </div>
            ))}
          </div>
        ) : null}
        <div className="mt-4">
          <CampoImagenes name="fotos" titulo="Agregar fotos" />
        </div>
      </section>

      <button type="submit" disabled={pendiente} className={enviar} style={{ alignSelf: "flex-start" }}>
        {pendiente ? "Guardando…" : "Guardar artículo"}
      </button>
    </form>
  );
}
