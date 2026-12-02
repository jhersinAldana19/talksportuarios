"use client";
/* eslint-disable @next/next/no-img-element */

import { useActionState, useEffect, useState, type ReactNode } from "react";
import {
  restaurarImagenOriginal,
  subirImagenMarca,
  type EstadoImagen,
} from "@/app/admin/acciones/configuracion";
import { alerta, ayuda } from "@/components/clases-formulario";
import type { CampoImagenMarca } from "@/lib/marca";

const MAX_MB = 10;

// Encuadre del hero en el inicio (src/app/(public)/page.tsx): en celular se ve una franja
// de ~390 × 320 px con object-position 64 %; en computadora, 72 %.
const PROPORCION_CELULAR = 390 / 320;
const POSICION_CELULAR = 0.64;

/**
 * Una imagen de la marca (hero o logo): vista previa, elegir archivo, publicar y restaurar.
 * La imagen elegida solo se ve aquí hasta pulsar «Publicar imagen».
 */
export function TarjetaImagenMarca({
  campo,
  titulo,
  indicaciones,
  urlActual,
  esOriginal,
  fondo = "claro",
}: {
  campo: CampoImagenMarca;
  titulo: string;
  indicaciones: ReactNode;
  /** Imagen que se ve hoy en el sitio. */
  urlActual: string;
  esOriginal: boolean;
  /** Fondo de la vista previa de un logo. */
  fondo?: "claro" | "oscuro";
}) {
  const [estadoSubir, subir, subiendo] = useActionState(subirImagenMarca, {} as EstadoImagen);
  const [estadoRestaurar, restaurar, restaurando] = useActionState(restaurarImagenOriginal, {} as EstadoImagen);
  const [elegida, setElegida] = useState<{ url: string; nombre: string } | null>(null);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [proporcion, setProporcion] = useState(3);
  const [ultimo, setUltimo] = useState<"subir" | "restaurar">("subir");

  // Al terminar «Publicar» React vacía el formulario (también el archivo elegido):
  // se descarta la vista previa local para que no quede una imagen sin archivo detrás.
  const [estadoPrevio, setEstadoPrevio] = useState(estadoSubir);
  if (estadoSubir !== estadoPrevio) {
    setEstadoPrevio(estadoSubir);
    setElegida(null);
  }

  // Libera la memoria de la vista previa local al cambiarla o salir.
  useEffect(() => () => {
    if (elegida) URL.revokeObjectURL(elegida.url);
  }, [elegida]);

  const vista = elegida?.url ?? urlActual;
  const esHero = campo === "heroUrl";
  const ocupado = subiendo || restaurando;

  // El error local (formato o peso) manda; si no, el resultado de la última acción.
  const mensaje: EstadoImagen = errorLocal ? { error: errorLocal } : ultimo === "subir" ? estadoSubir : estadoRestaurar;

  function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    setErrorLocal(null);
    if (!archivo) return setElegida(null);
    if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) {
      e.target.value = "";
      setElegida(null);
      return setErrorLocal("Formato no admitido. Usa JPG, PNG o WebP.");
    }
    if (archivo.size > MAX_MB * 1024 * 1024) {
      e.target.value = "";
      setElegida(null);
      return setErrorLocal(`La imagen pesa más de ${MAX_MB} MB. Usa una versión más liviana.`);
    }
    setElegida({ url: URL.createObjectURL(archivo), nombre: archivo.name });
  }

  const visibleCelular = Math.min(1, PROPORCION_CELULAR / proporcion);
  const izquierdaCelular = POSICION_CELULAR * (1 - visibleCelular);

  return (
    <section className="border border-borde bg-superficie p-5 sm:p-6">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-titulo">{titulo}</h3>
      <div className={`${ayuda} max-w-prose`}>{indicaciones}</div>

      {esHero ? (
        <div className="mt-5 flex flex-wrap items-end gap-4">
          <figure className="min-w-0 flex-1 basis-80">
            <div className="relative overflow-hidden rounded-lg bg-suave" style={{ aspectRatio: proporcion }}>
              <img
                src={vista}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                onLoad={(e) => {
                  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                  if (w && h) setProporcion(w / h);
                }}
              />
              <div
                aria-hidden
                className="absolute inset-y-[6%] rounded-md border-2 border-dashed border-white/90 shadow-[0_0_0_1px_rgb(0_0_0/0.25)]"
                style={{ left: `${izquierdaCelular * 100}%`, width: `${visibleCelular * 100}%` }}
              />
            </div>
            <figcaption className="mt-2 text-xs text-texto/70">
              Computadora. El recuadro punteado es la zona que también se ve en celulares.
            </figcaption>
          </figure>
          <figure className="w-28 shrink-0">
            <div className="relative overflow-hidden rounded-lg bg-suave" style={{ aspectRatio: PROPORCION_CELULAR }}>
              <img src={vista} alt="" className="absolute inset-0 h-full w-full object-cover object-[64%_center]" />
            </div>
            <figcaption className="mt-2 text-center text-xs text-texto/70">Celular</figcaption>
          </figure>
        </div>
      ) : (
        <div
          className="mt-5 flex h-28 items-center justify-center rounded-lg px-6"
          style={{ background: fondo === "oscuro" ? "var(--brand-primario, #252875)" : "#ffffff", border: "1px solid var(--borde, #ddd)" }}
        >
          <img src={vista} alt="" className="max-h-14 w-auto max-w-full object-contain" />
        </div>
      )}

      {elegida && (
        <p className="mt-3 text-xs text-texto/80">
          Vista previa de <strong className="font-medium">{elegida.nombre}</strong>. Aún no se ve en el sitio: pulsa
          «Publicar imagen».
        </p>
      )}

      {(mensaje.error || mensaje.ok) && (
        <p
          role="alert"
          className={`mt-4 ${alerta}`}
          style={mensaje.ok ? { color: "var(--titulo)", borderColor: "var(--color-marino)" } : undefined}
        >
          {mensaje.error ?? mensaje.ok}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <form action={subir} onSubmit={() => setUltimo("subir")} className="contents">
          <input type="hidden" name="campo" value={campo} />
          <label className="boton-borde">
            <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="2" />
              <path d="m21 16-5-5-9 9" />
            </svg>
            Elegir imagen
            <input
              type="file"
              name="archivo"
              accept="image/jpeg,image/png,image/webp"
              onChange={alElegir}
              disabled={ocupado}
              className="sr-only"
            />
          </label>
          <button type="submit" className="boton" disabled={!elegida || ocupado}>
            {subiendo ? "Publicando…" : "Publicar imagen"}
          </button>
        </form>

        <form
          action={restaurar}
          onSubmit={(e) => {
            if (!confirm(`¿Volver a la imagen original en «${titulo}»?`)) return e.preventDefault();
            setErrorLocal(null);
            setUltimo("restaurar");
          }}
        >
          <input type="hidden" name="campo" value={campo} />
          <button type="submit" className="boton-borde" disabled={esOriginal || ocupado}>
            <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            {restaurando ? "Restaurando…" : "Restaurar original"}
          </button>
        </form>
      </div>
    </section>
  );
}
