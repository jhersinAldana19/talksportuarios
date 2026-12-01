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
        .contacto-form { display: flex; flex-direction: column; gap: 1rem; }
        .contacto-par { display: grid; gap: 1rem; }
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
        País (opcional)
        <input name="pais" maxLength={80} autoComplete="country-name" className={campo} />
      </label>
      <label className={etiqueta}>
        Mensaje
        <textarea name="mensaje" required minLength={10} maxLength={4000} rows={5} className={campo} />
      </label>
      <button type="submit" className="boton self-start" disabled={pendiente}>
        {pendiente ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
