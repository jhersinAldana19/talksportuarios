"use client";

import { IconoEliminar } from "@/components/admin/Iconos";

export function EliminarConsulta({
  accion,
  id,
  nombre,
  filtro,
}: {
  accion: (formData: FormData) => void | Promise<void>;
  id: string;
  nombre: string;
  filtro: string;
}) {
  return (
    <form action={accion}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="filtro" value={filtro} />
      <button
        type="submit"
        className="accion-tabla es-peligro"
        title="Eliminar"
        aria-label={`Eliminar el mensaje de ${nombre}`}
        onClick={(evento) => {
          if (!confirm(`¿Eliminar el mensaje de ${nombre}? Esta acción no se puede deshacer.`)) {
            evento.preventDefault();
          }
        }}
      >
        <IconoEliminar />
      </button>
    </form>
  );
}
