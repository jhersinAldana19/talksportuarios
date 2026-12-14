"use client";
/* eslint-disable @next/next/no-img-element */

import { useActionState, useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import {
  restaurarImagenOriginal,
  subirImagenMarca,
  type EstadoImagen,
} from "@/app/admin/acciones/configuracion";
import { alerta, ayuda } from "@/components/clases-formulario";
import type { CampoImagenMarca } from "@/lib/marca";

const MAX_MB = 10;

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
  posicion = "50% 50%",
  textoBanner,
}: {
  campo: CampoImagenMarca;
  titulo: string;
  indicaciones: ReactNode;
  /** Imagen que se ve hoy en el sitio. */
  urlActual: string;
  esOriginal: boolean;
  /** Fondo de la vista previa de un logo. */
  fondo?: "claro" | "oscuro";
  /** Encuadre dentro del círculo del inicio o del banner. */
  posicion?: string;
  /** Título que se ve sobre el banner (solo en la imagen de una página interior). */
  textoBanner?: string;
}) {
  const [estadoSubir, subir, subiendo] = useActionState(subirImagenMarca, {} as EstadoImagen);
  const [estadoRestaurar, restaurar, restaurando] = useActionState(restaurarImagenOriginal, {} as EstadoImagen);
  const [elegida, setElegida] = useState<{ url: string; nombre: string } | null>(null);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [ultimo, setUltimo] = useState<"subir" | "restaurar">("subir");
  const [arrastrando, setArrastrando] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const profundidad = useRef(0);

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
  const esCirculo = campo === "heroPrincipalUrl" || campo === "heroUrl";
  const esBanner =
    campo === "heroFormacionUrl" ||
    campo === "heroEventosUrl" ||
    campo === "heroAliadosUrl" ||
    campo === "heroVocesUrl";
  const ocupado = subiendo || restaurando;

  function usarArchivo(archivo: File) {
    const tipoOk = /^image\/(jpeg|png|webp)$/.test(archivo.type) || /\.(jpe?g|png|webp)$/i.test(archivo.name);
    if (!tipoOk) {
      if (entrada.current) entrada.current.value = "";
      setElegida(null);
      setErrorLocal("Formato no admitido. Usa JPG, PNG o WebP.");
      return;
    }
    if (archivo.size > MAX_MB * 1024 * 1024) {
      if (entrada.current) entrada.current.value = "";
      setElegida(null);
      setErrorLocal(`La imagen pesa más de ${MAX_MB} MB. Usa una versión más liviana.`);
      return;
    }
    if (entrada.current) {
      const datos = new DataTransfer();
      datos.items.add(archivo);
      entrada.current.files = datos.files;
    }
    setErrorLocal(null);
    setElegida({ url: URL.createObjectURL(archivo), nombre: archivo.name });
  }

  function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return setElegida(null);
    usarArchivo(archivo);
  }

  function alEntrar(e: DragEvent) {
    e.preventDefault();
    profundidad.current += 1;
    setArrastrando(true);
  }

  function alSalir(e: DragEvent) {
    e.preventDefault();
    profundidad.current -= 1;
    if (profundidad.current <= 0) {
      profundidad.current = 0;
      setArrastrando(false);
    }
  }

  function alSoltar(e: DragEvent) {
    e.preventDefault();
    profundidad.current = 0;
    setArrastrando(false);
    const archivo = e.dataTransfer.files?.[0];
    if (archivo) usarArchivo(archivo);
  }

  const mensaje: EstadoImagen = errorLocal ? { error: errorLocal } : ultimo === "subir" ? estadoSubir : estadoRestaurar;

  return (
    <section className="border border-borde bg-superficie p-5 sm:p-6">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-titulo">{titulo}</h3>
      <div className={`${ayuda} max-w-prose`}>{indicaciones}</div>

      {esCirculo ? (
        <div className="mt-5">
          <button
            type="button"
            aria-label={`Cambiar ${titulo}. Arrastra una imagen o ábrela desde tus archivos.`}
            onClick={() => entrada.current?.click()}
            onDragEnter={alEntrar}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
            }}
            onDragLeave={alSalir}
            onDrop={alSoltar}
            className={`relative block size-52 cursor-pointer overflow-hidden rounded-full border-0 bg-suave p-0 ${arrastrando ? "ring-2 ring-marino" : ""}`}
          >
            <img
              src={vista}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: posicion }}
            />
            {arrastrando ? <CapaSoltar /> : null}
          </button>
          <p className="mt-2 text-xs text-texto/70">Así se ve en el inicio.</p>
        </div>
      ) : esBanner ? (
        <div className="mt-5">
          <button
            type="button"
            aria-label={`Cambiar ${titulo}. Arrastra una imagen o ábrela desde tus archivos.`}
            onClick={() => entrada.current?.click()}
            onDragEnter={alEntrar}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
            }}
            onDragLeave={alSalir}
            onDrop={alSoltar}
            className={`relative block h-32 w-full cursor-pointer overflow-hidden rounded-[3px] border-0 bg-suave p-0 sm:h-40 ${arrastrando ? "ring-2 ring-marino" : ""}`}
          >
            <img
              src={vista}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: posicion }}
            />
            <span className="absolute inset-0 bg-[rgb(8_9_29/0.45)]" aria-hidden />
            {textoBanner ? (
              <span className="absolute inset-0 flex items-center justify-center text-2xl font-light text-white">
                {textoBanner}
              </span>
            ) : null}
            {arrastrando ? <CapaSoltar /> : null}
          </button>
          <p className="mt-2 text-xs text-texto/70">Así se ve el banner de la página, con el velo azul y el título.</p>
        </div>
      ) : (
        <button
          type="button"
          aria-label={`Cambiar ${titulo}. Arrastra una imagen o ábrela desde tus archivos.`}
          onClick={() => entrada.current?.click()}
          onDragEnter={alEntrar}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }}
          onDragLeave={alSalir}
          onDrop={alSoltar}
          className={`relative mt-5 flex h-28 w-full cursor-pointer items-center justify-center rounded-lg border-0 px-6 ${arrastrando ? "ring-2 ring-marino" : ""}`}
          style={{ background: fondo === "oscuro" ? "var(--brand-primario, #252875)" : "#ffffff", boxShadow: "inset 0 0 0 1px var(--borde, #ddd)" }}
        >
          <img src={vista} alt="" className="max-h-14 w-auto max-w-full object-contain" />
          {arrastrando ? <CapaSoltar /> : null}
        </button>
      )}

      <p className="mt-2 text-xs text-texto/60">Arrastra una imagen sobre la vista o haz clic en ella.</p>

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
              ref={entrada}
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

function CapaSoltar() {
  return (
    <span className="absolute inset-0 flex items-center justify-center bg-fondo/85 px-3 text-center text-xs font-medium text-titulo">
      Suelta para reemplazar
    </span>
  );
}
