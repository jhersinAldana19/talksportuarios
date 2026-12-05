"use client";

import { useActionState, useState } from "react";
import { guardarInvitado } from "@/app/admin/acciones/invitados";
import { ayuda, campo, etiqueta } from "@/components/admin/clases";
import { CampoImagen } from "@/components/admin/CampoImagen";
import { FormularioPasos } from "@/components/admin/FormularioPasos";
import type { EstadoFormulario } from "@/lib/formulario";
import { slugify } from "@/lib/slug";

export type ValoresInvitado = {
  id: string;
  nombre: string;
  slug: string;
  cargo: string;
  empresa: string;
  bio: string;
  fotoUrl: string;
  linkedinUrl: string;
};

export function FormularioInvitado({ invitado }: { invitado: ValoresInvitado | null }) {
  const [estado, accion, pendiente] = useActionState(guardarInvitado, {} as EstadoFormulario);
  const [nombre, setNombre] = useState(invitado?.nombre ?? "");
  const [slug, setSlug] = useState(invitado?.slug ?? "");
  const [slugManual, setSlugManual] = useState(Boolean(invitado?.slug));

  return (
    <form action={accion}>
      {invitado && <input type="hidden" name="id" value={invitado.id} />}
      <FormularioPasos
        error={estado.error}
        pendiente={pendiente}
        textoEnviar={invitado ? "Guardar cambios" : "Crear invitado"}
        pasos={[
          {
            id: "persona",
            titulo: "Persona",
            contenido: (
              <>
                <div className="fila-campos cols-2">
                  <label className={etiqueta}>
                    Nombre
                    <input
                      name="nombre"
                      required
                      value={nombre}
                      onChange={(evento) => {
                        const valor = evento.target.value;
                        setNombre(valor);
                        if (!slugManual) setSlug(slugify(valor));
                      }}
                      placeholder="Nombre y apellido"
                      className={campo}
                    />
                  </label>
                  <label className={etiqueta}>
                    Slug
                    <input
                      name="slug"
                      required
                      value={slug}
                      onChange={(evento) => {
                        setSlugManual(true);
                        setSlug(evento.target.value);
                      }}
                      placeholder="nombre-y-apellido"
                      className={campo}
                    />
                    <span className={ayuda}>Se propone a partir del nombre. Será la URL pública.</span>
                  </label>
                </div>
                <div className="fila-campos cols-2">
                  <label className={etiqueta}>
                    Cargo
                    <input name="cargo" defaultValue={invitado?.cargo ?? ""} placeholder="Jefe de operaciones" className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Empresa
                    <input name="empresa" defaultValue={invitado?.empresa ?? ""} placeholder="Terminal del Callao" className={campo} />
                  </label>
                </div>
              </>
            ),
          },
          {
            id: "perfil",
            titulo: "Perfil",
            contenido: (
              <>
                <label className={etiqueta}>
                  Biografía
                  <textarea
                    name="bio"
                    rows={5}
                    defaultValue={invitado?.bio ?? ""}
                    placeholder="Trayectoria en el sector portuario y de qué va a hablar en el Talk."
                    className={campo}
                  />
                </label>
                <div className="fila-campos cols-2">
                  <CampoImagen
                    name="fotoUrl"
                    titulo="Foto"
                    valorInicial={invitado?.fotoUrl || null}
                    forma="foto"
                    indicaciones="Foto de rostro, cuadrada (mín. 300 × 300 px). JPG, PNG o WebP de hasta 10 MB."
                  />
                  <label className={etiqueta}>
                    LinkedIn
                    <input
                      name="linkedinUrl"
                      type="url"
                      defaultValue={invitado?.linkedinUrl ?? ""}
                      placeholder="https://www.linkedin.com/in/usuario"
                      className={campo}
                    />
                  </label>
                </div>
              </>
            ),
          },
        ]}
      />
    </form>
  );
}
