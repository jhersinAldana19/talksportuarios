"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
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
  const [arrastrando, setArrastrando] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const profundidad = useRef(0);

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

  function usarArchivo(archivo: File) {
    const problema = problemaDe(archivo);
    if (problema) {
      if (entrada.current) entrada.current.value = "";
      setElegida(null);
      setErrorLocal(problema);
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
        : "h-32 w-full max-w-xs rounded-lg bg-white px-4";
  const ajuste = forma === "logo" ? "object-contain" : "object-cover";
  const mensaje = errorLocal ?? error;

  return (
    <div className={etiqueta}>
      <span>{titulo}</span>
      <input type="hidden" name={name} value={guardada} />

      <div className={`mt-2 flex flex-wrap gap-4 ${grande ? "flex-col items-start" : "items-center"}`}>
        <button
          type="button"
          aria-label={vista ? `Cambiar ${titulo}` : `Subir ${titulo}. Arrastra una imagen o ábrela desde tus archivos.`}
          onClick={() => entrada.current?.click()}
          onDragEnter={alEntrar}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }}
          onDragLeave={alSalir}
          onDrop={alSoltar}
          className={`relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden border-0 p-0 text-texto/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--color-magenta)] ${caja} ${
            forma === "logo" ? (arrastrando ? "ring-2 ring-marino" : "ring-1 ring-borde") : arrastrando ? "ring-2 ring-marino" : ""
          }`}
          style={grande ? { width: "15rem", height: "15rem" } : undefined}
        >
          {vista ? (
            <img src={vista} alt="" className={`h-full w-full ${ajuste} ${forma === "logo" ? "max-h-16" : ""}`} />
          ) : (
            <span className="flex flex-col items-center gap-2 px-3 text-center font-normal normal-case tracking-normal">
              <IconoCamara className={grande ? "size-14" : forma === "foto" ? "size-8" : "size-10"} />
              <span className="text-xs leading-snug text-texto/60">
                Arrastra una imagen
                <span className="mt-0.5 block text-[0.7rem] text-texto/45">o haz clic para elegirla</span>
              </span>
            </span>
          )}
          {arrastrando && (
            <span className="absolute inset-0 flex items-center justify-center bg-fondo/85 px-3 text-center text-xs font-medium text-titulo">
              Suelta para {vista ? "reemplazar" : "subir"}
            </span>
          )}
        </button>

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

/**
 * Varias imágenes a la vez (noticias, hero). El input se llama `name` y admite múltiples archivos.
 */
export function CampoImagenes({
  name = "fotos",
  titulo,
  indicaciones,
  required = false,
}: {
  name?: string;
  titulo: string;
  indicaciones?: ReactNode;
  required?: boolean;
}) {
  const [elegidas, setElegidas] = useState<Elegida[]>([]);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const lista = useRef<Elegida[]>([]);
  const profundidad = useRef(0);

  useEffect(
    () => () => {
      for (const elegida of lista.current) URL.revokeObjectURL(elegida.url);
    },
    [],
  );

  function publicar(siguientes: Elegida[]) {
    lista.current = siguientes;
    if (entrada.current) {
      const datos = new DataTransfer();
      for (const elegida of siguientes) datos.items.add(elegida.archivo);
      entrada.current.files = datos.files;
    }
    setElegidas(siguientes);
  }

  function agregar(archivos: File[]) {
    const siguientes = [...lista.current];
    let aviso: string | null = null;
    for (const archivo of archivos) {
      const problema = problemaDe(archivo);
      if (problema) {
        aviso = problema;
        continue;
      }
      const repetida = siguientes.some(
        (elegida) =>
          elegida.archivo.name === archivo.name &&
          elegida.archivo.size === archivo.size &&
          elegida.archivo.lastModified === archivo.lastModified,
      );
      if (repetida) continue;
      siguientes.push({ url: URL.createObjectURL(archivo), nombre: archivo.name, archivo });
    }
    setErrorLocal(aviso);
    publicar(siguientes);
  }

  function quitar(url: string) {
    const elegida = lista.current.find((item) => item.url === url);
    if (elegida) URL.revokeObjectURL(elegida.url);
    publicar(lista.current.filter((item) => item.url !== url));
  }

  return (
    <div className={etiqueta}>
      <span>{titulo}</span>
      <button
        type="button"
        aria-label={`${titulo}. Arrastra imágenes o ábrelas desde tus archivos.`}
        onClick={() => entrada.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault();
          profundidad.current += 1;
          setArrastrando(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          profundidad.current -= 1;
          if (profundidad.current <= 0) {
            profundidad.current = 0;
            setArrastrando(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          profundidad.current = 0;
          setArrastrando(false);
          const archivos = Array.from(e.dataTransfer.files);
          if (archivos.length) agregar(archivos);
        }}
        className={`relative mt-2 flex h-36 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-0 bg-suave p-4 text-texto/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--color-magenta)] ${
          arrastrando ? "ring-2 ring-marino" : "ring-1 ring-borde"
        }`}
      >
        <IconoCamara className="size-10" />
        <span className="text-center text-xs font-normal normal-case tracking-normal leading-snug text-texto/60">
          Arrastra una o varias imágenes
          <span className="mt-0.5 block text-[0.7rem] text-texto/45">Puedes repetirlo: cada una se suma a la lista</span>
        </span>
        {arrastrando ? (
          <span className="absolute inset-0 flex items-center justify-center bg-fondo/85 px-3 text-center text-xs font-medium text-titulo">
            Suelta para subir
          </span>
        ) : null}
      </button>
      <input
        ref={entrada}
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp"
        multiple
        required={required}
        onChange={(e) => {
          const archivos = Array.from(e.target.files ?? []);
          if (archivos.length) agregar(archivos);
        }}
        className="sr-only"
      />
      {elegidas.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {elegidas.map((elegida, indice) => (
            <li key={elegida.url} className="overflow-hidden rounded-lg bg-white ring-1 ring-borde">
              <img src={elegida.url} alt="" className="h-28 w-full object-cover" />
              <span className="flex items-center justify-between gap-2 px-2 py-1.5">
                <span className="min-w-0 truncate text-xs text-texto/70">
                  {indice + 1}. {elegida.nombre}
                </span>
                <button type="button" onClick={() => quitar(elegida.url)} className="shrink-0 text-xs font-medium text-magenta">
                  Quitar
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {elegidas.length > 0 ? (
        <span className={ayuda}>
          {elegidas.length === 1 ? "1 imagen en la lista." : `${elegidas.length} imágenes en la lista.`} Puedes seguir
          agregando. Se guardan todas al pulsar el botón de abajo.
        </span>
      ) : null}
      {indicaciones ? <span className={ayuda}>{indicaciones}</span> : null}
      {errorLocal ? (
        <span className="mt-2 block text-sm font-normal normal-case tracking-normal text-magenta" role="alert">
          {errorLocal}
        </span>
      ) : null}
    </div>
  );
}

type Elegida = { url: string; nombre: string; archivo: File };

function problemaDe(archivo: File) {
  const tipoOk = /^image\/(jpeg|png|webp)$/.test(archivo.type) || /\.(jpe?g|png|webp)$/i.test(archivo.name);
  if (!tipoOk) return "Formato no admitido. Usa JPG, PNG o WebP.";
  if (archivo.size > MAX_MB * 1024 * 1024) return `La imagen pesa más de ${MAX_MB} MB. Usa una más liviana.`;
  return null;
}

function IconoCamara({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 8.5h3.2l1.3-2h7l1.3 2H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z" strokeLinejoin="round" />
      <circle cx="12" cy="13.5" r="3.2" />
    </svg>
  );
}
