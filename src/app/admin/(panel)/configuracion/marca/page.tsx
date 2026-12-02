import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioMarca } from "@/components/admin/FormularioMarca";
import { SECCIONES_CONFIGURACION } from "@/components/admin/secciones-configuracion";
import { TarjetaImagenMarca } from "@/components/admin/TarjetaImagenMarca";
import { TarjetaTextosInicio } from "@/components/admin/TarjetaTextosInicio";
import { ARCHIVO_OFICIAL, MARCA_OFICIAL } from "@/lib/marca";
import { obtenerMarcaAdmin } from "@/services/configuracion";
import { MAX_MB_IMAGEN } from "@/services/imagenes";

export const metadata: Metadata = { title: "Marca del sitio" };

const MENSAJES_OK: Record<string, string> = {
  guardado: "Cambios aplicados en el sitio público. Si no te convencen, usa «Deshacer último cambio».",
  restaurado: "Se restauró la marca oficial de Talks Portuarios.",
  deshecho: "Se revirtió el último cambio de marca.",
};

const seccion = SECCIONES_CONFIGURACION.find((s) => s.id === "marca")!;

export default function PaginaMarca({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-texto">Cargando marca…</p>}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const [{ ok, error }, marca] = await Promise.all([searchParams, obtenerMarcaAdmin()]);

  return (
    <section>
      <h2 className="text-lg font-semibold text-titulo">{seccion.texto}</h2>
      <p className="mt-2 max-w-prose text-texto/80">{seccion.descripcion}</p>

      <div className="mt-6 flex flex-col gap-6">
        <TarjetaTextosInicio tituloActual={marca.heroTitulo} subtituloActual={marca.heroSubtitulo} />
        <TarjetaImagenMarca
          campo="heroUrl"
          titulo="Imagen principal (hero)"
          urlActual={marca.heroUrl}
          esOriginal={marca.heroUrl === MARCA_OFICIAL.heroUrl}
          indicaciones={
            <>
              Medida recomendada <strong>2880 × 960 px</strong> (mínimo 1280 px de ancho), JPG, PNG o WebP de hasta{" "}
              {MAX_MB_IMAGEN} MB. El título va sobre el <strong>lado izquierdo</strong>: déjalo más limpio. En celulares
              solo se ve la zona del recuadro punteado.
            </>
          }
        />
        <TarjetaImagenMarca
          campo="logoUrl"
          titulo="Logo positivo"
          urlActual={marca.logoUrl ?? ARCHIVO_OFICIAL.logoUrl}
          esOriginal={marca.logoUrl === null}
          indicaciones={
            <>
              Versión a color para <strong>fondos claros</strong> (inicio de sesión, fichas de aliados). PNG o WebP con{" "}
              <strong>fondo transparente</strong>, horizontal y de al menos 120 px de alto.
            </>
          }
        />
        <TarjetaImagenMarca
          campo="logoContrasteUrl"
          titulo="Logo de contraste"
          fondo="oscuro"
          urlActual={marca.logoContrasteUrl ?? ARCHIVO_OFICIAL.logoContrasteUrl}
          esOriginal={marca.logoContrasteUrl === null}
          indicaciones={
            <>
              Versión en <strong>blanco</strong> para fondos oscuros: barra superior, pie de página, panel y modo oscuro.
              PNG o WebP con <strong>fondo transparente</strong>, horizontal y de al menos 120 px de alto.
            </>
          }
        />
      </div>

      <h3 className="mt-10 text-sm font-semibold uppercase tracking-wide text-titulo">Colores</h3>
      <FormularioMarca
        marca={marca}
        mensajeOk={ok ? MENSAJES_OK[ok] : undefined}
        mensajeError={error}
      />
    </section>
  );
}
