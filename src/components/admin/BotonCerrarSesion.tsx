"use client";

import { useState, useTransition } from "react";
import { cerrarSesion } from "@/app/admin/actions";
import { ModalConfirmacion } from "@/components/admin/ModalConfirmacion";
import { IconoSalir } from "@/components/admin/iconos-panel";

/** Cierra la sesión tras confirmar y vuelve al inicio público. */
export function BotonCerrarSesion() {
  const [abierto, setAbierto] = useState(false);
  const [pendiente, startTransition] = useTransition();

  function confirmar() {
    startTransition(async () => {
      await cerrarSesion();
    });
  }

  return (
    <>
      <button type="button" className="boton-cerrar-sesion" onClick={() => setAbierto(true)}>
        <span className="pie-panel-icono" aria-hidden="true">
          <IconoSalir />
        </span>
        Cerrar sesión
      </button>

      <ModalConfirmacion
        abierto={abierto}
        titulo="Cerrar sesión"
        descripcion="Vas a salir del panel y volver al inicio del sitio."
        textoConfirmar="Cerrar sesión"
        textoCancelar="Cancelar"
        peligro
        pendiente={pendiente}
        onCancelar={() => {
          if (!pendiente) setAbierto(false);
        }}
        onConfirmar={confirmar}
      />
    </>
  );
}
