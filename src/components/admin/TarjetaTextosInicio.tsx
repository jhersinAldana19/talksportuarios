"use client";

import { useActionState, useState } from "react";
import { guardarTextosInicio, type EstadoImagen } from "@/app/admin/acciones/configuracion";
import { alerta, ayuda, campo, etiqueta } from "@/components/clases-formulario";
import {
  MAX_SUBTITULO_HERO,
  MAX_TITULO_HERO,
  SUBTITULO_HERO_OFICIAL,
  TITULO_HERO_OFICIAL,
} from "@/lib/marca";

const limpiar = (texto: string) => texto.replace(/\s+/g, " ").trim();

/** Título grande (h1) y frase de debajo en el inicio: escribir, publicar o volver a los originales. */
export function TarjetaTextosInicio({
  tituloActual,
  subtituloActual,
}: {
  tituloActual: string | null;
  subtituloActual: string | null;
}) {
  const [estado, accion, pendiente] = useActionState(guardarTextosInicio, {} as EstadoImagen);
  const publicado = {
    titulo: tituloActual ?? TITULO_HERO_OFICIAL,
    subtitulo: subtituloActual ?? SUBTITULO_HERO_OFICIAL,
  };
  const [titulo, setTitulo] = useState(publicado.titulo);
  const [subtitulo, setSubtitulo] = useState(publicado.subtitulo);

  // Tras publicar o restaurar, los cuadros muestran lo que quedó en el sitio.
  const clave = `${publicado.titulo}|${publicado.subtitulo}`;
  const [clavePrevia, setClavePrevia] = useState(clave);
  if (clave !== clavePrevia) {
    setClavePrevia(clave);
    setTitulo(publicado.titulo);
    setSubtitulo(publicado.subtitulo);
  }

  const sinCambios = limpiar(titulo) === publicado.titulo && limpiar(subtitulo) === publicado.subtitulo;
  const sonOriginales = tituloActual === null && subtituloActual === null;

  return (
    <section className="border border-borde bg-superficie p-5 sm:p-6">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-titulo">Textos del inicio</h3>
      <p className={`${ayuda} max-w-prose`}>
        Van sobre la imagen principal. El título es lo primero que leen Google y las IA: conviene que diga con claridad
        qué es Talks Portuarios.
      </p>

      <form action={accion} className="mt-4 flex flex-col gap-4">
        <label className={etiqueta}>
          Título
          <textarea
            name="titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            maxLength={MAX_TITULO_HERO}
            rows={2}
            required
            className={campo}
          />
          <span className={ayuda}>
            {titulo.length} / {MAX_TITULO_HERO}
          </span>
        </label>

        <label className={etiqueta}>
          Frase bajo el título
          <textarea
            name="subtitulo"
            value={subtitulo}
            onChange={(e) => setSubtitulo(e.target.value)}
            maxLength={MAX_SUBTITULO_HERO}
            rows={2}
            className={campo}
          />
          <span className={ayuda}>
            {subtitulo.length} / {MAX_SUBTITULO_HERO}. Si la dejas vacía, se usa el lema: «{SUBTITULO_HERO_OFICIAL}».
          </span>
        </label>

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
            {pendiente ? "Publicando…" : "Publicar textos"}
          </button>
          <button
            type="submit"
            name="restaurar"
            value="true"
            formNoValidate
            className="boton-borde"
            disabled={pendiente || sonOriginales}
            onClick={(e) => {
              if (!confirm("¿Volver al título y la frase originales?")) e.preventDefault();
            }}
          >
            Restaurar originales
          </button>
        </div>
      </form>
    </section>
  );
}
