"use client";

import { useActionState } from "react";
import { guardarCuentaPropia, guardarFotoPropia } from "@/app/admin/acciones/cuenta";
import { CampoContrasena } from "@/components/CampoContrasena";
import { ayuda, campo, etiqueta } from "@/components/clases-formulario";
import { CampoImagen } from "@/components/admin/CampoImagen";
import { FormularioPasos } from "@/components/admin/FormularioPasos";
import type { EstadoFormulario } from "@/lib/formulario";

const FORM_CUENTA = "form-cuenta";

export function FormularioCuenta({
  nombre,
  email,
  fotoUrl,
  mensajeOk,
  mensajeFoto,
}: {
  nombre: string;
  email: string;
  fotoUrl: string | null;
  mensajeOk?: string;
  mensajeFoto?: string;
}) {
  const [estado, accion, pendiente] = useActionState(guardarCuentaPropia, {} as EstadoFormulario);
  const [estadoFoto, accionFoto, pendienteFoto] = useActionState(guardarFotoPropia, {} as EstadoFormulario);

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

      <section className="form-seccion" style={{ marginTop: "1.5rem" }}>
        <h2 className="form-seccion-titulo">Identidad</h2>
        <div className="identidad-cuenta">
          <style>{`
            .identidad-cuenta {
              display: grid;
              gap: 1.25rem 2.5rem;
              align-items: center;
              justify-content: start;
            }
            .identidad-foto { display: flex; flex-direction: column; align-items: flex-start; }
            .identidad-campos { display: flex; flex-direction: column; gap: 1rem; min-width: 0; width: min(100%, 22rem); }
            @media (min-width: 720px) {
              .identidad-cuenta { grid-template-columns: auto minmax(0, 22rem); }
            }
          `}</style>
          <form action={accionFoto} className="identidad-foto">
            {mensajeFoto && !estadoFoto.error ? (
              <p
                role="status"
                className="alerta-admin"
                style={{ color: "var(--titulo)", borderColor: "var(--color-marino)", marginBottom: "1rem" }}
              >
                {mensajeFoto}
              </p>
            ) : null}
            {estadoFoto.error ? (
              <p role="alert" className="alerta-admin" style={{ marginBottom: "1rem" }}>
                {estadoFoto.error}
              </p>
            ) : null}
            <CampoImagen
              name="fotoUrl"
              titulo="Foto de perfil"
              valorInicial={fotoUrl}
              forma="foto"
              grande
              notaAlElegir="Pulsa «Guardar foto» para aplicarla."
              indicaciones="Opcional. Sin foto se muestran tus iniciales."
            />
            <button type="submit" className="boton" disabled={pendienteFoto} style={{ marginTop: "1rem" }}>
              {pendienteFoto ? "Guardando…" : "Guardar foto"}
            </button>
          </form>
          <div className="identidad-campos">
            <label>
              <span className={etiqueta}>Nombre</span>
              <input
                form={FORM_CUENTA}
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
                form={FORM_CUENTA}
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
      </section>

      <form id={FORM_CUENTA} action={accion}>
        <FormularioPasos
          error={estado.error}
          pendiente={pendiente}
          textoEnviar="Guardar cuenta"
          pasos={[
            {
              id: "seguridad",
              titulo: "Seguridad",
              contenido: (
                <>
                  <p className={ayuda} style={{ marginTop: 0 }}>
                    Déjalo vacío si no vas a cambiar la contraseña. Para cambiarla, completa los tres campos.
                  </p>
                  <div className="fila-campos cols-3">
                    <label>
                      <span className={etiqueta}>Contraseña actual</span>
                      <CampoContrasena name="contraseñaActual" autoComplete="current-password" />
                    </label>
                    <label>
                      <span className={etiqueta}>Contraseña nueva</span>
                      <CampoContrasena name="contraseñaNueva" autoComplete="new-password" />
                    </label>
                    <label>
                      <span className={etiqueta}>Repetir contraseña nueva</span>
                      <CampoContrasena name="confirmacion" autoComplete="new-password" />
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
