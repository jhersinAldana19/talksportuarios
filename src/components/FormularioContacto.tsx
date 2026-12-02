"use client";

import { useActionState } from "react";
import { campo, etiqueta } from "@/components/clases-formulario";
import { ETIQUETA_MOTIVO, MOTIVOS_CONSULTA } from "@/lib/consultas";
import { enviarConsulta, type EstadoContacto } from "@/app/(public)/contacto/actions";

const inicial: EstadoContacto = {};

export function FormularioContacto() {
  const [estado, accion, pendiente] = useActionState(enviarConsulta, inicial);

  if (estado.enviado) {
    return (
      <p className="text-texto" role="status">
        Recibimos tu mensaje. Te responderemos al correo que dejaste.
      </p>
    );
  }

  return (
    <form action={accion} className="contacto-form" noValidate={false}>
      <style>{`
        .contacto-form { display: flex; flex-direction: column; gap: 0.55rem; }
        .contacto-form .campo-admin { min-height: 1.9rem; margin-top: 0.25rem; padding: 0.28rem 0.55rem; }
        .contacto-form textarea.campo-admin { min-height: 0; }
        .contacto-par { display: grid; gap: 0.7rem; }
        .contacto-trampa {
          position: absolute;
          left: -9999px;
          width: 1px;
          height: 1px;
          overflow: hidden;
        }
        @media (min-width: 640px) {
          .contacto-par { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
      <div className="contacto-trampa" aria-hidden="true">
        <label>
          Sitio web
          <input name="sitioWeb" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {estado.error ? (
        <p role="alert" className="text-sm text-magenta">
          {estado.error}
        </p>
      ) : null}
      <label className={etiqueta}>
        Motivo
        <select name="motivo" required defaultValue="" className={campo}>
          <option value="" disabled>
            Elige uno
          </option>
          {MOTIVOS_CONSULTA.map((motivo) => (
            <option key={motivo} value={motivo}>
              {ETIQUETA_MOTIVO[motivo]}
            </option>
          ))}
        </select>
      </label>
      <div className="contacto-par">
        <label className={etiqueta}>
          Nombre
          <input name="nombre" required maxLength={120} autoComplete="name" className={campo} />
        </label>
        <label className={etiqueta}>
          Correo electrónico
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={campo} />
        </label>
      </div>
      <div className="contacto-par">
        <label className={etiqueta}>
          Teléfono (opcional)
          <input name="telefono" type="tel" maxLength={40} autoComplete="tel" className={campo} />
        </label>
        <label className={etiqueta}>
          Empresa (opcional)
          <input name="empresa" maxLength={120} autoComplete="organization" className={campo} />
        </label>
      </div>
      <label className={etiqueta}>
        Mensaje
        <textarea name="mensaje" required minLength={10} maxLength={4000} rows={3} className={campo} />
      </label>
      <button type="submit" className="boton self-start" disabled={pendiente}>
        {pendiente ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
