"use client";

import { useActionState } from "react";
import { guardarSlide, guardarSlidesNuevos } from "@/app/admin/acciones/carrusel";
import { CampoImagen } from "@/components/admin/CampoImagen";
import { alerta, ayuda, etiqueta, enviar } from "@/components/admin/clases";
import type { EstadoFormulario } from "@/lib/formulario";

export type ValoresSlide = {
  id: string;
  imagenUrl: string;
  titulo: string;
  noticiaId: string;
  orden: number;
  activo: boolean;
};

const vacio: EstadoFormulario = {};

export function FormularioCarrusel({ slide }: { slide: ValoresSlide | null }) {
  const [estado, accion, pendiente] = useActionState(slide ? guardarSlide : guardarSlidesNuevos, vacio);

  return (
    <form action={accion} className="carrusel-form mt-6">
      <style>{`
        .carrusel-form { display: flex; flex-direction: column; gap: 1.25rem; max-width: 40rem; }
        .carrusel-seccion {
          background: var(--superficie);
          border: 1px solid var(--borde);
          border-radius: 3px;
          padding: 1.25rem 1.35rem 1.4rem;
        }
        .carrusel-seccion h2 {
          margin: 0 0 1rem;
          font-size: 1.375rem;
          font-weight: 600;
          line-height: 1.25;
          color: var(--titulo);
        }
      `}</style>

      {slide ? <input type="hidden" name="id" value={slide.id} /> : null}
      {estado.error ? (
        <p role="alert" className={alerta}>
          {estado.error}
        </p>
      ) : null}

      <section className="carrusel-seccion">
        <h2>Imagen</h2>
        {slide ? (
          <CampoImagen
            name="imagen"
            titulo="Imagen del hero"
            valorInicial={slide.imagenUrl}
            forma="ancha"
            indicaciones="JPG, PNG o WebP, de al menos 800 px de ancho."
          />
        ) : (
          <label className="block">
            <span className={etiqueta}>Imágenes</span>
            <input name="fotos" type="file" accept="image/jpeg,image/png,image/webp" multiple required className="text-sm" />
            <span className={ayuda}>JPG, PNG o WebP. Puedes elegir varias. En el sitio solo se ve la foto.</span>
          </label>
        )}
      </section>

      {slide ? <input type="hidden" name="orden" value={String(slide.orden)} /> : null}

      <button type="submit" disabled={pendiente} className={enviar} style={{ alignSelf: "flex-start" }}>
        {pendiente ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
