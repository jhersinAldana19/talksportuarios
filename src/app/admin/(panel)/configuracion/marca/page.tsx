import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { FormularioMarca } from "@/components/admin/FormularioMarca";
import { SECCIONES_CONFIGURACION } from "@/components/admin/secciones-configuracion";
import { TarjetaImagenMarca } from "@/components/admin/TarjetaImagenMarca";
import { TarjetaTextosInicio } from "@/components/admin/TarjetaTextosInicio";
import {
  ARCHIVO_OFICIAL,
  HERO_ALIADOS_OFICIAL,
  HERO_VOCES_OFICIAL,
  HERO_EVENTOS_OFICIAL,
  HERO_FORMACION_OFICIAL,
  HERO_PRINCIPAL_OFICIAL,
  MARCA_OFICIAL,
} from "@/lib/marca";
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
    <Suspense fallback={<EsqueletoFormulario />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const [{ ok, error }, marca] = await Promise.all([searchParams, obtenerMarcaAdmin()]);

  return (
    <section>
      <p className="max-w-prose text-texto/80">{seccion.descripcion}</p>

      <div className="mt-6 flex flex-col gap-6">
        <TarjetaTextosInicio tituloActual={marca.heroTitulo} subtituloActual={marca.heroSubtitulo} />
        <TarjetaImagenMarca
          campo="heroPrincipalUrl"
          titulo="Imagen principal"
          urlActual={marca.heroPrincipalUrl ?? HERO_PRINCIPAL_OFICIAL}
          esOriginal={marca.heroPrincipalUrl === null}
          posicion="50% 36%"
          indicaciones={
            <>
              El círculo grande del inicio, junto al título. JPG, PNG o WebP de al menos <strong>800 px</strong> de
              ancho y hasta {MAX_MB_IMAGEN} MB. En el celular no se muestra.
            </>
          }
        />
        <TarjetaImagenMarca
          campo="heroUrl"
          titulo="Imagen secundaria"
          urlActual={marca.heroUrl}
          esOriginal={marca.heroUrl === MARCA_OFICIAL.heroUrl}
          posicion="72% 42%"
          indicaciones={
            <>
              El círculo más chico, pegado al principal. Es la foto del puerto. Medida recomendada{" "}
              <strong>2880 × 960 px</strong> (mínimo 1280 px de ancho), JPG, PNG o WebP de hasta {MAX_MB_IMAGEN} MB.
              En el celular no se muestra.
            </>
          }
        />
        <TarjetaImagenMarca
          campo="heroFormacionUrl"
          titulo="Imagen de Formación"
          urlActual={marca.heroFormacionUrl ?? HERO_FORMACION_OFICIAL}
          esOriginal={marca.heroFormacionUrl === null}
          posicion="50% 24%"
          textoBanner="Formación"
          indicaciones={
            <>
              El banner de la página Formación, con el mismo alto y el mismo velo azul que el de Noticias. Mejor una
              foto <strong>horizontal</strong> de al menos <strong>1600 px</strong> de ancho (mínimo 400 px), JPG, PNG o
              WebP de hasta {MAX_MB_IMAGEN} MB. Se recorta al centro, así que deja lo importante en el medio.
            </>
          }
        />
        <TarjetaImagenMarca
          campo="heroEventosUrl"
          titulo="Imagen de Eventos"
          urlActual={marca.heroEventosUrl ?? HERO_EVENTOS_OFICIAL}
          esOriginal={marca.heroEventosUrl === null}
          posicion="50% 58%"
          textoBanner="Eventos"
          indicaciones={
            <>
              El banner de la página Eventos, con el mismo alto y el mismo velo azul que el de Noticias. Mejor una
              foto <strong>horizontal</strong> de al menos <strong>1600 px</strong> de ancho (mínimo 400 px), JPG, PNG o
              WebP de hasta {MAX_MB_IMAGEN} MB. Se recorta al centro, así que deja lo importante en el medio.
            </>
          }
        />
        <TarjetaImagenMarca
          campo="heroAliadosUrl"
          titulo="Imagen de Aliados"
          urlActual={marca.heroAliadosUrl ?? HERO_ALIADOS_OFICIAL}
          esOriginal={marca.heroAliadosUrl === null}
          posicion="50% 50%"
          textoBanner="Aliados"
          indicaciones={
            <>
              El banner de la página Aliados, con el mismo alto y el mismo velo azul que el de Noticias. Mejor una
              foto <strong>horizontal</strong> de al menos <strong>1600 px</strong> de ancho (mínimo 400 px), JPG, PNG o
              WebP de hasta {MAX_MB_IMAGEN} MB. Se recorta al centro, así que deja lo importante en el medio.
            </>
          }
        />
        <TarjetaImagenMarca
          campo="heroVocesUrl"
          titulo="Imagen de Voces del sector"
          urlActual={marca.heroVocesUrl ?? HERO_VOCES_OFICIAL}
          esOriginal={marca.heroVocesUrl === null}
          posicion="50% 42%"
          textoBanner="Voces del sector"
          indicaciones={
            <>
              El banner de la página Voces del sector, con el mismo alto y el mismo velo azul que el de Noticias. Mejor
              una foto <strong>horizontal</strong> de al menos <strong>1600 px</strong> de ancho (mínimo 400 px), JPG,
              PNG o WebP de hasta {MAX_MB_IMAGEN} MB. Se recorta al centro, así que deja lo importante en el medio.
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

      <FormularioMarca
        marca={marca}
        mensajeOk={ok ? MENSAJES_OK[ok] : undefined}
        mensajeError={error}
      />
    </section>
  );
}
