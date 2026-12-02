"use client";

import { useActionState, useMemo, useState } from "react";
import {
  deshacerConfiguracionMarca,
  guardarConfiguracionMarca,
  restaurarConfiguracionMarca,
} from "@/app/admin/acciones/configuracion";
import { ayuda, alerta, campoCorto, etiqueta } from "@/components/clases-formulario";
import { ARCHIVO_OFICIAL, type MarcaSitio } from "@/lib/marca";
import type { EstadoFormulario } from "@/lib/formulario";

export function FormularioMarca({
  marca,
  mensajeOk,
  mensajeError,
}: {
  marca: MarcaSitio & { tieneRespaldo: boolean };
  mensajeOk?: string;
  mensajeError?: string;
}) {
  const [estado, accion, pendiente] = useActionState(guardarConfiguracionMarca, {} as EstadoFormulario);
  const [primario, setPrimario] = useState(marca.colorPrimario);
  const [secundario, setSecundario] = useState(marca.colorSecundario);
  const [terciario, setTerciario] = useState(marca.colorTerciario);
  const [confirmar, setConfirmar] = useState(false);

  const preview = useMemo(
    () => ({
      primario,
      secundario,
      terciario,
      logo: marca.logoContrasteUrl ?? ARCHIVO_OFICIAL.logoContrasteUrl,
      hero: marca.heroUrl,
    }),
    [primario, secundario, terciario, marca.logoContrasteUrl, marca.heroUrl],
  );

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
      <section className="border border-borde bg-superficie p-5 sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-titulo">Colores</h3>
        <p className={`${ayuda} max-w-prose`}>
          Azul de la identidad 2026 (títulos y barra). Magenta (botones y acentos). Blanco
          (texto sobre el magenta). Se aplican como variables CSS en todo el sitio.
        </p>

        {(mensajeOk || estado.error || mensajeError) && (
          <p role="alert" className={`mt-4 ${mensajeOk ? "alerta-admin" : alerta}`} style={mensajeOk ? { color: "var(--titulo)", borderColor: "var(--color-marino)" } : undefined}>
            {mensajeOk ?? estado.error ?? mensajeError}
          </p>
        )}

        <form action={accion} className="mt-4 flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
              <label className={etiqueta}>
                Primario
                <input
                  type="color"
                  value={primario}
                  onChange={(e) => setPrimario(e.target.value)}
                  className="mt-2 h-9 w-14 cursor-pointer border border-borde bg-transparent p-1"
                  aria-label="Color primario"
                />
                <input
                  name="colorPrimario"
                  value={primario}
                  onChange={(e) => setPrimario(e.target.value)}
                  className={campoCorto}
                  pattern="#[0-9A-Fa-f]{6}"
                  required
                />
              </label>
              <label className={etiqueta}>
                Secundario
                <input
                  type="color"
                  value={secundario}
                  onChange={(e) => setSecundario(e.target.value)}
                  className="mt-2 h-9 w-14 cursor-pointer border border-borde bg-transparent p-1"
                  aria-label="Color secundario"
                />
                <input
                  name="colorSecundario"
                  value={secundario}
                  onChange={(e) => setSecundario(e.target.value)}
                  className={campoCorto}
                  pattern="#[0-9A-Fa-f]{6}"
                  required
                />
              </label>
              <label className={etiqueta}>
                Terciario
                <input
                  type="color"
                  value={terciario}
                  onChange={(e) => setTerciario(e.target.value)}
                  className="mt-2 h-9 w-14 cursor-pointer border border-borde bg-transparent p-1"
                  aria-label="Color terciario"
                />
                <input
                  name="colorTerciario"
                  value={terciario}
                  onChange={(e) => setTerciario(e.target.value)}
                  className={campoCorto}
                  pattern="#[0-9A-Fa-f]{6}"
                  required
                />
              </label>
            </div>

          <label className="flex items-start gap-2 text-sm text-titulo">
            <input
              type="checkbox"
              name="confirmar"
              checked={confirmar}
              onChange={(e) => setConfirmar(e.target.checked)}
              className="mt-0.5 size-4 accent-magenta"
              required
            />
            <span>
              Confirmo que estos cambios se verán en el sitio público. Si me equivoco, podré deshacer el último
              cambio o restaurar la marca oficial.
            </span>
          </label>

          <button type="submit" disabled={pendiente || !confirmar} className="boton self-start disabled:opacity-50">
            {pendiente ? "Guardando…" : "Aplicar en el sitio"}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-borde pt-6">
          <form action={deshacerConfiguracionMarca}>
            <button
              type="submit"
              disabled={!marca.tieneRespaldo}
              className="form-pasos-secundario disabled:opacity-40"
              style={{
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid rgb(17 25 102 / 0.28)",
                borderRadius: 3,
                background: "#fff",
                color: "var(--titulo)",
                padding: "0.75rem 1.15rem",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: marca.tieneRespaldo ? "pointer" : "not-allowed",
              }}
            >
              Deshacer último cambio
            </button>
          </form>
          <form
            action={restaurarConfiguracionMarca}
            onSubmit={(e) => {
              if (!confirm("¿Restaurar colores, logos y hero oficiales de Talks Portuarios?")) {
                e.preventDefault();
                return;
              }
              const ok = confirm("Última confirmación: el sitio volverá a la marca oficial.");
              if (!ok) e.preventDefault();
            }}
          >
            <input type="hidden" name="confirmar" value="true" />
            <button
              type="submit"
              style={{
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid var(--color-magenta)",
                borderRadius: 3,
                background: "#fff",
                color: "var(--color-magenta)",
                padding: "0.75rem 1.15rem",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Restaurar marca oficial
            </button>
          </form>
        </div>
      </section>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="text-sm font-medium text-titulo">Vista previa</p>
        <div className="mt-3 overflow-hidden border border-borde" style={{ background: preview.primario }}>
          <div className="flex items-center gap-2 px-3 py-3" style={{ color: preview.terciario }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.logo} alt="" className="h-8 w-auto max-w-[8rem] object-contain" />
          </div>
          <div className="relative aspect-[16/9] bg-black/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <div className="flex gap-2 p-3">
            <span
              className="inline-flex px-3 py-2 text-sm font-medium"
              style={{ background: preview.secundario, color: preview.terciario }}
            >
              Botón
            </span>
            <span className="inline-flex px-3 py-2 text-sm" style={{ color: preview.terciario, opacity: 0.9 }}>
              Acento {preview.secundario}
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
