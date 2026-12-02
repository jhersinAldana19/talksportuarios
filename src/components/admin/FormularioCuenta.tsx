"use client";

import { useActionState } from "react";
import { guardarCuentaPropia } from "@/app/admin/acciones/cuenta";
import { CampoContrasena } from "@/components/CampoContrasena";
import { ayuda, campo, etiqueta } from "@/components/clases-formulario";
import { CampoImagen } from "@/components/admin/CampoImagen";
import { FormularioPasos } from "@/components/admin/FormularioPasos";
import type { EstadoFormulario } from "@/lib/formulario";

export function FormularioCuenta({
  nombre,
  email,
  fotoUrl,
  mensajeOk,
}: {
  nombre: string;
  email: string;
  fotoUrl: string | null;
  mensajeOk?: string;
}) {
  const [estado, accion, pendiente] = useActionState(guardarCuentaPropia, {} as EstadoFormulario);

  return (
    <div className="mt-2">
      {mensajeOk && !estado.error && (
        <p
          role="status"
          className="alerta-admin"
          style={{ color: "var(--titulo)", borderColor: "var(--color-marino)", marginBottom: "1.25rem" }}
        >
          {mensajeOk}
        </p>
      )}

      <form action={accion}>
        <FormularioPasos
          error={estado.error}
          pendiente={pendiente}
          textoEnviar="Guardar cuenta"
          pasos={[
            {
              id: "identidad",
              titulo: "Identidad",
              contenido: (
                <div className="identidad-cuenta">
                  <style>{`
                    .identidad-cuenta {
                      display: grid;
                      gap: 1.25rem 2.5rem;
                      align-items: center;
                      justify-content: start;
                    }
                    .identidad-campos { display: flex; flex-direction: column; gap: 1rem; min-width: 0; width: min(100%, 22rem); }
                    @media (min-width: 720px) {
                      .identidad-cuenta { grid-template-columns: auto minmax(0, 22rem); }
                    }
                  `}</style>
                  <CampoImagen
                    name="fotoUrl"
                    titulo="Foto de perfil"
                    valorInicial={fotoUrl}
                    forma="foto"
                    grande
                    indicaciones="Opcional. Sin foto se muestran tus iniciales."
                  />
                  <div className="identidad-campos">
                    <label>
                      <span className={etiqueta}>Nombre</span>
                      <input
                        name="nombre"
                        required
                        defaultValue={nombre}
                        autoComplete="name"
                        maxLength={120}
                        className={campo}
                      />
                    </label>
                    <label>
                      <span className={etiqueta}>Correo</span>
                      <input
                        name="email"
                        type="email"
                        required
                        defaultValue={email}
                        autoComplete="username"
                        maxLength={200}
                        className={campo}
                      />
                      <span className={ayuda}>Con este correo entras al panel.</span>
                    </label>
                  </div>
                </div>
              ),
            },
            {
              id: "seguridad",
              titulo: "Seguridad",
              contenido: (
                <>
                  <p className={ayuda} style={{ marginTop: 0 }}>
                    Déjalo vacío si solo quieres actualizar nombre o correo. Para cambiar la
                    contraseña, completa los tres campos.
                  </p>
                  <div className="fila-campos cols-3">
                    <label>
                      <span className={etiqueta}>Contraseña actual</span>
                      <CampoContrasena name="contraseñaActual" autoComplete="current-password" />
                    </label>
                    <label>
                      <span className={etiqueta}>Contraseña nueva</span>
                      <CampoContrasena name="contraseñaNueva" autoComplete="new-password" minLength={8} />
                    </label>
                    <label>
                      <span className={etiqueta}>Repetir contraseña nueva</span>
                      <CampoContrasena name="confirmacion" autoComplete="new-password" minLength={8} />
                    </label>
                  </div>
                </>
              ),
            },
          ]}
        />
      </form>
    </div>
  );
}
