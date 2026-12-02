"use client";

import { useActionState, useState } from "react";
import { guardarTituloInicio, type EstadoImagen } from "@/app/admin/acciones/configuracion";
import { alerta, ayuda, campo } from "@/components/clases-formulario";
import { MAX_TITULO_HERO, TITULO_HERO_OFICIAL } from "@/lib/marca";

/** Título grande (h1) del inicio: escribir, publicar o volver al original. */
export function TarjetaTituloInicio({ tituloActual }: { tituloActual: string | null }) {
  const [estado, accion, pendiente] = useActionState(guardarTituloInicio, {} as EstadoImagen);
  const publicado = tituloActual ?? TITULO_HERO_OFICIAL;
  const [titulo, setTitulo] = useState(publicado);

  // Tras publicar o restaurar, el cuadro muestra lo que quedó en el sitio.
  const [publicadoPrevio, setPublicadoPrevio] = useState(publicado);
  if (publicado !== publicadoPrevio) {
    setPublicadoPrevio(publicado);
    setTitulo(publicado);
  }

  const sinCambios = titulo.replace(/\s+/g, " ").trim() === publicado;

  return (
    <section className="border border-borde bg-superficie p-5 sm:p-6">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-titulo">Título del inicio</h3>
      <p className={`${ayuda} max-w-prose`}>
        Es el texto grande sobre la imagen principal. También es lo primero que leen Google y las IA: conviene que diga
        con claridad qué es Talks Portuarios. Máximo {MAX_TITULO_HERO} caracteres.
      </p>

      <form action={accion} className="mt-4 flex flex-col gap-4">
        <textarea
          name="titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={MAX_TITULO_HERO}
          rows={2}
          required
          className={campo}
          aria-label="Título del inicio"
        />
        <span className="-mt-2 text-xs text-texto/70">
          {titulo.length} / {MAX_TITULO_HERO}
        </span>

        {(estado.error || estado.ok) && (
          <p
            role="alert"
            className={alerta}
            style={estado.ok ? { color: "var(--titulo)", borderColor: "var(--color-marino)" } : undefined}
          >
            {estado.error ?? estado.ok}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="boton" disabled={pendiente || sinCambios}>
            {pendiente ? "Publicando…" : "Publicar título"}
          </button>
          <button
            type="submit"
            name="restaurar"
            value="true"
            formNoValidate
            className="boton-borde"
            disabled={pendiente || tituloActual === null}
            onClick={(e) => {
              if (!confirm(`¿Volver al título original?\n\n«${TITULO_HERO_OFICIAL}»`)) e.preventDefault();
            }}
          >
            Restaurar original
          </button>
        </div>
      </form>
    </section>
  );
}
