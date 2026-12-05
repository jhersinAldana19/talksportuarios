"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export type PasoFormulario = {
  id: string;
  titulo: string;
  contenido: ReactNode;
};

/**
 * Un solo formulario, con títulos de sección. No es un asistente:
 * crear o editar un registro no tiene un orden obligatorio.
 * El nombre del componente se mantiene para no reescribir cada formulario.
 */
export function FormularioPasos({
  pasos,
  error,
  pendiente,
  textoEnviar = "Guardar",
  compacto = false,
  children,
}: {
  pasos: PasoFormulario[];
  error?: string;
  pendiente: boolean;
  textoEnviar?: string;
  /** Campos cortos (nombre, correo, contraseña): ~20rem. */
  compacto?: boolean;
  /** Campos ocultos u otros bloques fijos (vista previa, etc.). */
  children?: ReactNode;
}) {
  const baseId = useId();
  const raizRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const form = raizRef.current?.closest("form");
    if (!form) return;

    function alEnviar(evento: Event) {
      const campos = raizRef.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        "input, select, textarea",
      );
      if (!campos) return;
      for (const campo of campos) {
        if (campo.disabled || campo.type === "hidden") continue;
        if (!campo.checkValidity()) {
          evento.preventDefault();
          campo.reportValidity();
          campo.focus();
          return;
        }
      }
    }

    form.addEventListener("submit", alEnviar);
    return () => form.removeEventListener("submit", alEnviar);
  }, [pasos.length]);

  return (
    <div className={`form-pasos${compacto ? " es-compacto" : ""}`} ref={raizRef}>
      <style>{`
        .form-pasos {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-top: 1.35rem;
        }
        .form-seccion {
          background: #ffffff;
          border: 0;
          border-radius: 0;
          padding: 1.35rem 1.4rem 1.45rem;
        }
        .dark .form-seccion {
          background: var(--superficie);
        }
        .form-seccion-titulo {
          margin: 0 0 1.15rem;
          font-size: 1rem;
          line-height: 1.3;
          font-weight: 600;
          color: var(--titulo);
        }
        .form-pasos-cuerpo { display: flex; flex-direction: column; gap: 1.25rem; }
        .fila-campos {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 1.25rem 1.25rem;
          align-items: start;
        }
        .lista-opciones {
          margin: 0.55rem 0 0;
          max-height: 16rem;
          overflow: auto;
          padding: 0;
          list-style: none;
          background: #f1f1f8;
          border-radius: 8px;
        }
        .dark .lista-opciones { background: rgb(254 253 253 / 0.06); }
        .lista-opciones li {
          padding: 0.7rem 0.85rem;
          border-bottom: 1px solid #e4e4e4;
        }
        .dark .lista-opciones li { border-bottom-color: rgb(254 253 253 / 0.1); }
        .lista-opciones li:last-child { border-bottom: 0; }
        .fila-campos .campo-admin { width: 100%; max-width: none; }
        @media (min-width: 720px) {
          .fila-campos.cols-2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
          .fila-campos.cols-3 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr); }
          .fila-campos.cols-corto { grid-template-columns: minmax(0, 1fr) 9rem; }
          .fila-campos.cols-video { grid-template-columns: minmax(0, 1fr) 8.5rem 12.5rem; }
          .fila-campos.cols-cuando { grid-template-columns: 12.5rem minmax(0, 1fr) auto; align-items: end; }
        }
        .form-pasos.es-compacto .form-pasos-nav .boton { width: auto; align-self: flex-start; }
      `}</style>

      {error && (
        <p role="alert" className="alerta-admin">
          {error}
        </p>
      )}

      {children}

      {pasos.map((paso) => (
        <section key={paso.id} className="form-seccion" aria-labelledby={`${baseId}-${paso.id}`}>
          <h2 id={`${baseId}-${paso.id}`} className="form-seccion-titulo">
            {paso.titulo}
          </h2>
          <div className="form-pasos-cuerpo">{paso.contenido}</div>
        </section>
      ))}

      <div className="form-pasos-nav">
        <button type="submit" disabled={pendiente} className="boton cursor-pointer border-0 disabled:opacity-50">
          {pendiente ? "Guardando…" : textoEnviar}
        </button>
      </div>
    </div>
  );
}
