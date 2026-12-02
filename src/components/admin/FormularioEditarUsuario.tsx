"use client";

import Link from "next/link";
import { useActionState } from "react";
import { editarUsuario } from "@/app/admin/acciones/usuarios";
import { CampoContrasena } from "@/components/CampoContrasena";
import { CampoImagen } from "@/components/admin/CampoImagen";
import { alerta, ayuda, campo, etiqueta, formularioCortoDuo } from "@/components/clases-formulario";
import { enviar } from "@/components/admin/clases";
import type { EstadoFormulario } from "@/lib/formulario";

/** Un administrador edita a otro: datos, foto y, opcionalmente, una contraseña nueva. */
export function FormularioEditarUsuario({
  usuario,
}: {
  usuario: { id: string; nombre: string; email: string; fotoUrl: string | null };
}) {
  const [estado, accion, pendiente] = useActionState(editarUsuario, {} as EstadoFormulario);

  return (
    <form action={accion} className={`mt-6 ${formularioCortoDuo}`}>
      <input type="hidden" name="id" value={usuario.id} />
      {estado.error && (
        <p role="alert" className={alerta}>
          {estado.error}
        </p>
      )}

      <CampoImagen
        name="fotoUrl"
        titulo="Foto de perfil"
        valorInicial={usuario.fotoUrl}
        forma="foto"
        indicaciones="Opcional. Sin foto se muestran sus iniciales."
      />

      <div className="formulario-corto-duo">
        <div>
          <label>
            <span className={etiqueta}>Nombre</span>
            <input name="nombre" required defaultValue={usuario.nombre} autoComplete="off" maxLength={120} className={campo} />
          </label>
          <label>
            <span className={etiqueta}>Correo</span>
            <input
              name="email"
              type="email"
              required
              defaultValue={usuario.email}
              autoComplete="off"
              maxLength={200}
              className={campo}
            />
            <span className={ayuda}>Con este correo entra al panel.</span>
          </label>
        </div>
        <div>
          <label>
            <span className={etiqueta}>Contraseña nueva</span>
            <CampoContrasena name="password" autoComplete="new-password" minLength={8} />
          </label>
          <label>
            <span className={etiqueta}>Repetir contraseña nueva</span>
            <CampoContrasena name="confirmacion" autoComplete="new-password" minLength={8} />
            <span className={ayuda}>
              Déjalas vacías para no cambiarla. Útil si olvidó la suya: luego pásasela y que la cambie en su cuenta.
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pendiente} className={enviar}>
          {pendiente ? "Guardando…" : "Guardar cambios"}
        </button>
        <Link href="/admin/configuracion/acceso" className="boton-borde">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
