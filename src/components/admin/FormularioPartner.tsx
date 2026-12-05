"use client";

import { useActionState } from "react";
import { guardarPartner } from "@/app/admin/acciones/partners";
import { ayuda, campo, campoMedio, etiqueta } from "@/components/admin/clases";
import { SelectorMarca } from "@/components/SelectorMarca";
import { CampoImagen } from "@/components/admin/CampoImagen";
import { FormularioPasos } from "@/components/admin/FormularioPasos";
import { Estado, NivelPartner } from "@/generated/prisma/enums";
import { ETIQUETA_NIVEL } from "@/lib/formato";
import type { EstadoFormulario } from "@/lib/formulario";

export type ValoresPartner = {
  id: string;
  nombre: string;
  slug: string;
  web: string;
  logoUrl: string;
  frase: string;
  descripcion: string;
  beneficios: string;
  relacionComercial: boolean;
  estado: string;
  nivel: string;
  orden: number;
  activo: boolean;
};

export function FormularioPartner({ partner }: { partner: ValoresPartner | null }) {
  const [estado, accion, pendiente] = useActionState(guardarPartner, {} as EstadoFormulario);

  return (
    <form action={accion}>
      {partner && <input type="hidden" name="id" value={partner.id} />}
      <FormularioPasos
        error={estado.error}
        pendiente={pendiente}
        textoEnviar={partner ? "Guardar cambios" : "Crear partner"}
        pasos={[
          {
            id: "identidad",
            titulo: "Identidad",
            contenido: (
              <>
                <div className="fila-campos cols-2">
                  <label className={etiqueta}>
                    Nombre
                    <input name="nombre" required defaultValue={partner?.nombre ?? ""} placeholder="Sarmiento Academia" className={campo} />
                  </label>
                  <label className={etiqueta}>
                    Slug de la ficha
                    <input
                      name="slug"
                      defaultValue={partner?.slug ?? ""}
                      placeholder="sarmiento-academia"
                      className={campo}
                    />
                    <span className={ayuda}>Dirección pública: /aliados/slug. Solo se publica con nivel Aliado.</span>
                  </label>
                </div>
                <div className="fila-campos cols-corto">
                  <label className={etiqueta}>
                    Nivel
                    <SelectorMarca
                      nombre="nivel"
                      etiqueta="Nivel"
                      valorInicial={partner?.nivel ?? "ALIADO"}
                      opciones={Object.values(NivelPartner).map((nivel) => ({
                        valor: nivel,
                        texto: ETIQUETA_NIVEL[nivel],
                      }))}
                    />
                  </label>
                  <label className={etiqueta}>
                    Orden
                    <input
                      name="orden"
                      inputMode="numeric"
                      defaultValue={partner?.orden ?? 0}
                      className={campo}
                    />
                    <span className={ayuda}>Dentro del mismo nivel, el menor aparece primero.</span>
                  </label>
                </div>
              </>
            ),
          },
          {
            id: "contenido",
            titulo: "Contenido",
            contenido: (
              <>
                <label className={etiqueta}>
                  Frase de la alianza
                  <input
                    name="frase"
                    defaultValue={partner?.frase ?? ""}
                    placeholder="Formación para la comunidad portuaria"
                    className={campo}
                  />
                </label>
                <div className="fila-campos cols-2">
                  <label className={etiqueta}>
                    Quiénes son
                    <textarea
                      name="descripcion"
                      rows={4}
                      defaultValue={partner?.descripcion ?? ""}
                      placeholder="Academia de comercio exterior y logística."
                      className={campo}
                    />
                  </label>
                  <label className={etiqueta}>
                    Beneficios para la comunidad
                    <textarea
                      name="beneficios"
                      rows={4}
                      defaultValue={partner?.beneficios ?? ""}
                      placeholder={"Charlas abiertas para la comunidad\nMaterial de estudio"}
                      className={campo}
                    />
                    <span className={ayuda}>Uno por línea. Sin precios.</span>
                  </label>
                </div>
              </>
            ),
          },
          {
            id: "publicacion",
            titulo: "Enlaces y publicación",
            contenido: (
              <>
                <div className="fila-campos cols-2">
                  <label className={etiqueta}>
                    Web
                    <input
                      name="web"
                      type="url"
                      defaultValue={partner?.web ?? ""}
                      placeholder="https://www.empresa.pe"
                      className={campo}
                    />
                  </label>
                </div>
                <CampoImagen
                  name="logoUrl"
                  titulo="Logo"
                  valorInicial={partner?.logoUrl || null}
                  forma="logo"
                  indicaciones="PNG o WebP con fondo transparente, horizontal, de al menos 120 px de alto. Hasta 10 MB."
                />
                <label className="flex items-center gap-2 text-sm text-titulo">
                  <input
                    type="checkbox"
                    name="activo"
                    defaultChecked={partner?.activo ?? true}
                    className="size-4 accent-magenta"
                  />
                  Visible en la fila de logos
                </label>
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className={etiqueta}>
                    Ficha pública
                    <SelectorMarca
                      nombre="estado"
                      etiqueta="Ficha pública"
                      clase={campoMedio}
                      valorInicial={partner?.estado ?? "BORRADOR"}
                      opciones={Object.values(Estado).map((valor) => ({
                        valor,
                        texto: valor === "PUBLICADO" ? "Publicada" : "Borrador",
                      }))}
                    />
                  </label>
                  <label className="flex items-end gap-2 pb-2 text-sm text-titulo">
                    <input
                      type="checkbox"
                      name="relacionComercial"
                      defaultChecked={partner?.relacionComercial ?? false}
                      className="size-4 accent-magenta"
                    />
                    Hay comisión o pago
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
