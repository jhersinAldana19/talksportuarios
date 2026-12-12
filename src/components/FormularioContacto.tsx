"use client";

import { useActionState } from "react";
import { campo, etiqueta } from "@/components/clases-formulario";
import { SelectorMarca } from "@/components/SelectorMarca";
import { ui } from "@/i18n/interfaz";
import { MOTIVOS_CONSULTA } from "@/lib/consultas";
import type { Idioma } from "@/lib/idioma";
import { enviarConsulta, type EstadoContacto } from "@/app/(public)/contacto/actions";

const inicial: EstadoContacto = {};

export function FormularioContacto({ idioma }: { idioma: Idioma }) {
  const t = ui(idioma);
  const [estado, accion, pendiente] = useActionState(enviarConsulta, inicial);

  if (estado.enviado) {
    return (
      <p className="text-texto" role="status">
        {t.recibido}
      </p>
    );
  }

  return (
    <form action={accion} className="contacto-form" noValidate={false}>
      <style>{`
        .contacto-form { display: flex; flex-direction: column; gap: 1.05rem; }
        .contacto-form .etiqueta-admin { color: color-mix(in srgb, var(--texto) 62%, transparent); }
        .contacto-form .campo-admin { min-height: 2.65rem; margin-top: 0.4rem; padding: 0.6rem 0.8rem; }
        .contacto-form textarea.campo-admin { min-height: 7.5rem; padding-top: 0.7rem; }
        .contacto-rotulo { display: inline-flex; align-items: center; gap: 0.45rem; }
        .contacto-rotulo svg {
          width: 1rem;
          height: 1rem;
          flex: none;
          color: color-mix(in srgb, var(--texto) 62%, transparent);
        }
        .contacto-par { display: grid; gap: 1.05rem; }
        .contacto-form .boton { margin-top: 0.35rem; }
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
          {t.sitioWeb}
          <input name="sitioWeb" tabIndex={-1} autoComplete="off" />
          <input type="hidden" name="idioma" value={idioma} />
        </label>
      </div>
      {estado.error ? (
        <p role="alert" className="text-sm text-magenta">
          {estado.error}
        </p>
      ) : null}
      <label className={etiqueta}>
        <span className="contacto-rotulo">
          <Icono d="M243.31,136,144,36.69A15.86,15.86,0,0,0,132.69,32H40a8,8,0,0,0-8,8v92.69A15.86,15.86,0,0,0,36.69,144L136,243.31a16,16,0,0,0,22.63,0l84.68-84.68a16,16,0,0,0,0-22.63Zm-96,96L48,132.69V48h84.69L232,147.31ZM96,84A12,12,0,1,1,84,72,12,12,0,0,1,96,84Z" />
          {t.motivo}
        </span>
        <SelectorMarca
          nombre="motivo"
          etiqueta={t.motivo}
          requerido
          opciones={[
            { valor: "", texto: t.eligeMotivo },
            ...MOTIVOS_CONSULTA.map((motivo) => ({ valor: motivo, texto: t.motivos[motivo] })),
          ]}
        />
      </label>
      <div className="contacto-par">
        <label className={etiqueta}>
          <span className="contacto-rotulo">
            <Icono d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z" />
            {t.nombre}
          </span>
          <input
            name="nombre"
            required
            maxLength={120}
            autoComplete="name"
            placeholder={t.placeholderNombre}
            className={campo}
          />
        </label>
        <label className={etiqueta}>
          <span className="contacto-rotulo">
            <Icono d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM203.43,64,128,133.15,52.57,64ZM216,192H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z" />
            {t.correo}
          </span>
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            placeholder="nombre@empresa.pe"
            className={campo}
          />
        </label>
      </div>
      <div className="contacto-par">
        <label className={etiqueta}>
          <span className="contacto-rotulo">
            <Icono d="M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z" />
            {t.telefonoOpcional}
          </span>
          <input
            name="telefono"
            type="tel"
            maxLength={40}
            autoComplete="tel"
            placeholder="+51 999 000 000"
            className={campo}
          />
        </label>
        <label className={etiqueta}>
          <span className="contacto-rotulo">
            <Icono d="M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z" />
            {t.empresa}
          </span>
          <input
            name="empresa"
            maxLength={120}
            autoComplete="organization"
            placeholder="Terminal del Callao"
            className={campo}
          />
        </label>
      </div>
      <label className={etiqueta}>
        <span className="contacto-rotulo">
          <Icono d="M216,80H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8V96A16,16,0,0,0,216,80ZM66.55,137.78,40,159.25V48H168v88H71.58A8,8,0,0,0,66.55,137.78ZM216,207.25l-26.55-21.47a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32Z" />
          {t.mensaje}
        </span>
        <textarea
          name="mensaje"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          placeholder={t.placeholderMensaje}
          className={campo}
        />
      </label>
      <button type="submit" className="boton self-start" disabled={pendiente}>
        {pendiente ? t.enviando : t.enviar}
      </button>
    </form>
  );
}

function Icono({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
