"use client";

import { useActionState } from "react";
import { guardarConfiguracionContacto } from "@/app/admin/acciones/configuracion";
import { ayuda, campo, etiqueta } from "@/components/clases-formulario";
import { FormularioPasos } from "@/components/admin/FormularioPasos";
import type { ContactoSitio } from "@/lib/sitio";
import type { EstadoFormulario } from "@/lib/formulario";

export function FormularioContactoSitio({ contacto, mensajeOk }: { contacto: ContactoSitio; mensajeOk?: string }) {
  const [estado, accion, pendiente] = useActionState(guardarConfiguracionContacto, {} as EstadoFormulario);
  const guardado = !estado.error && mensajeOk;

  return (
    <div className="mt-6">
      {guardado ? (
        <p role="status" className="alerta-admin mb-5" style={{ color: "var(--titulo)", borderColor: "var(--color-marino)" }}>
          {mensajeOk}
        </p>
      ) : null}
      <form action={accion}>
        <FormularioPasos
          compacto
          error={estado.error}
          pendiente={pendiente}
          textoEnviar="Guardar contacto"
          pasos={[
            {
              id: "redes",
              titulo: "Redes y WhatsApp",
              contenido: (
                <>
                  <div className="fila-campos cols-2">
                    <label>
                      <span className={etiqueta}>YouTube</span>
                      <input
                        name="youtubeUrl"
                        type="url"
                        required
                        defaultValue={contacto.youtubeUrl}
                        maxLength={300}
                        className={campo}
                      />
                    </label>
                    <label>
                      <span className={etiqueta}>LinkedIn</span>
                      <input
                        name="linkedinUrl"
                        type="url"
                        required
                        defaultValue={contacto.linkedinUrl}
                        maxLength={300}
                        className={campo}
                      />
                    </label>
                  </div>
                  <div className="fila-campos cols-2">
                    <label>
                      <span className={etiqueta}>Número de WhatsApp</span>
                      <input
                        name="whatsappNumero"
                        type="tel"
                        required
                        defaultValue={contacto.whatsappNumero}
                        maxLength={30}
                        className={campo}
                      />
                      <span className={ayuda}>Se muestra en la página de Contacto.</span>
                    </label>
                    <label>
                      <span className={etiqueta}>Enlace de WhatsApp</span>
                      <input
                        name="whatsappUrl"
                        type="url"
                        required
                        defaultValue={contacto.whatsappUrl}
                        maxLength={300}
                        className={campo}
                      />
                      <span className={ayuda}>Lo abren el menú, el pie y el botón verde.</span>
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
