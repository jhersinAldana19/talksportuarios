"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ayuda, etiqueta } from "@/components/clases-formulario";

const MAX_MB = 10;

/**
 * Campo de imagen para los formularios del panel: «Elegir imagen» (archivo del equipo) y «Quitar».
 * Envía dos valores: «<name>» con la imagen que ya tenía (vacío si se quitó) y
 * «<name>Archivo» con el archivo nuevo. La acción lo resuelve con imagenDelFormulario().
 */
export function CampoImagen({
  name,
  titulo,
  valorInicial,
  indicaciones,
  forma = "logo",
  grande = false,
  notaAlElegir = "Se sube al guardar el formulario.",
  error,
  alCambiar,
}: {
  name: string;
  titulo: string;
  valorInicial: string | null;
  indicaciones?: ReactNode;
  /** logo: caja apaisada con fondo blanco · foto: cuadrada y redonda · ancha: 16:9. */
  forma?: "logo" | "foto" | "ancha";
  /** Círculo más grande, para la foto de la cuenta. */
  grande?: boolean;
  /** Frase tras elegir un archivo. */
  notaAlElegir?: string;
  error?: string;
  /** Avisa de la imagen que se ve ahora (para vistas previas del formulario). Vacío = sin imagen. */
  alCambiar?: (vista: string) => void;
}) {
  const [guardada, setGuardada] = useState(valorInicial ?? "");
  const [elegida, setElegida] = useState<{ url: string; nombre: string } | null>(null);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const entrada = useRef<HTMLInputElement>(null);

  const vista = elegida?.url ?? guardada;

  // Si React vacía el formulario tras enviarlo, el archivo elegido se pierde: se quita su vista previa.
  useEffect(() => {
    const formulario = entrada.current?.form;
    if (!formulario) return;
    const alVaciar = () => setElegida(null);
    formulario.addEventListener("reset", alVaciar);
    return () => formulario.removeEventListener("reset", alVaciar);
  }, []);

  useEffect(() => () => {
    if (elegida) URL.revokeObjectURL(elegida.url);
  }, [elegida]);

  useEffect(() => {
    alCambiar?.(vista);
  }, [vista, alCambiar]);

  function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    setErrorLocal(null);
    if (!archivo) return setElegida(null);
    let problema: string | null = null;
    if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) problema = "Formato no admitido. Usa JPG, PNG o WebP.";
    else if (archivo.size > MAX_MB * 1024 * 1024) problema = `La imagen pesa más de ${MAX_MB} MB. Usa una más liviana.`;
    if (problema) {
      e.target.value = "";
      setElegida(null);
      return setErrorLocal(problema);
    }
    setElegida({ url: URL.createObjectURL(archivo), nombre: archivo.name });
  }

  function quitar() {
    if (entrada.current) entrada.current.value = "";
    setElegida(null);
    setGuardada("");
    setErrorLocal(null);
  }

  const caja =
    forma === "foto"
      ? "size-28 rounded-full bg-suave"
      : forma === "ancha"
        ? "aspect-video w-full max-w-sm rounded-lg bg-suave"
        : "h-24 w-full max-w-xs rounded-lg bg-white px-4 ring-1 ring-borde";
  const ajuste = forma === "logo" ? "object-contain" : "object-cover";
  const mensaje = errorLocal ?? error;

  return (
    <div className={etiqueta}>
      <span>{titulo}</span>
      <input type="hidden" name={name} value={guardada} />

      <div className={`mt-2 flex flex-wrap gap-4 ${grande ? "flex-col items-start" : "items-center"}`}>
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden ${caja}`}
          style={grande ? { width: "15rem", height: "15rem" } : undefined}
        >
          {vista ? (
            <img src={vista} alt="" className={`h-full w-full ${ajuste} ${forma === "logo" ? "max-h-16" : ""}`} />
          ) : (
            <span className="px-2 text-center text-xs font-normal normal-case tracking-normal text-texto/60">
              Sin imagen
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="boton-borde">
            <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="2" />
              <path d="m21 16-5-5-9 9" />
            </svg>
            {vista ? "Cambiar imagen" : "Elegir imagen"}
            <input
              ref={entrada}
              type="file"
              name={`${name}Archivo`}
              accept="image/jpeg,image/png,image/webp"
              onChange={alElegir}
              className="sr-only"
            />
          </label>
          {vista && (
            <button type="button" onClick={quitar} className="boton-borde">
              Quitar
            </button>
          )}
        </div>
      </div>

      {elegida && (
        <span className={ayuda}>
          Elegiste <strong className="font-medium">{elegida.nombre}</strong>. {notaAlElegir}
        </span>
      )}
      {indicaciones && <span className={ayuda}>{indicaciones}</span>}
      {mensaje && (
        <span className="mt-2 block text-sm font-normal normal-case tracking-normal text-magenta" role="alert">
          {mensaje}
        </span>
      )}
    </div>
  );
}
