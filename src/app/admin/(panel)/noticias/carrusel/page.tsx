import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EsqueletoLista } from "@/components/admin/EsqueletoAdmin";
import { eliminarSlide } from "@/app/admin/acciones/carrusel";
import { AccionEditar, AccionEliminar } from "@/components/admin/AccionTabla";
import { CeldaPrincipal, EstadoLista } from "@/components/admin/CeldaLista";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { TablaPaginada } from "@/components/admin/TablaPaginada";
import { alerta } from "@/components/admin/clases";
import { campo, etiqueta } from "@/components/clases-formulario";
import { MAX_TITULO_HERO_NOTICIAS, TITULO_HERO_NOTICIAS } from "@/lib/marca";
import { guardarTextoHeroNoticias } from "@/app/admin/acciones/configuracion";
import { listarSlidesAdmin } from "@/services/carrusel";
import { obtenerMarcaAdmin } from "@/services/configuracion";

export const metadata: Metadata = { title: "Hero de Noticias" };

export default function PaginaCarrusel({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  return (
    <Suspense fallback={<EsqueletoLista />}>
      <Listado searchParams={searchParams} />
    </Suspense>
  );
}

async function Listado({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const [{ error, ok }, slides, marca] = await Promise.all([
    searchParams,
    listarSlidesAdmin(),
    obtenerMarcaAdmin(),
  ]);
  const tituloHero = marca.heroNoticiasTitulo ?? TITULO_HERO_NOTICIAS;

  return (
    <div>
      <EncabezadoAdmin
        titulo="Hero"
        volver={{ href: "/admin/noticias", texto: "Noticias" }}
        descripcion="Fotos de la franja de Noticias. No usa la foto de la nota. El número menor sale primero."
        accion={
          <Link href="/admin/noticias/carrusel/nueva" className="boton">
            Adjuntar imágenes
          </Link>
        }
      />

      <form action={guardarTextoHeroNoticias} className="mt-6 max-w-xl border border-borde bg-superficie p-5">
        <label className={etiqueta}>
          Texto del hero
          <input
            name="titulo"
            defaultValue={tituloHero}
            maxLength={MAX_TITULO_HERO_NOTICIAS}
            className={campo}
          />
          <span className="mt-1 block text-sm text-texto/70">
            Se ve centrado sobre las fotos. Si lo dejas vacío y guardas, vuelve a «{TITULO_HERO_NOTICIAS}».
          </span>
        </label>
        <button type="submit" className="boton mt-4">
          Guardar texto
        </button>
        {ok === "titulo" ? (
          <p className="mt-3 text-sm text-titulo">Texto publicado. Ya se ve en Noticias.</p>
        ) : null}
      </form>

      <p className="mt-6 max-w-3xl border border-borde bg-suave px-4 py-3 text-sm leading-relaxed text-texto">
        Sube aquí las fotos del hero. El texto de arriba va encima de todas.
      </p>

      {error ? (
        <p role="alert" className={`mt-6 ${alerta}`}>
          {error}
        </p>
      ) : null}

      {slides.length === 0 ? (
        <p className="mt-8 text-texto/70">Todavía no hay imágenes en el carrusel.</p>
      ) : (
        <TablaPaginada
          encabezado={
            <tr>
              <th>Imagen</th>
              <th>Nota</th>
              <th>Orden</th>
              <th>Estado</th>
              <th className="num">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          }
          filas={slides.map((slide) => (
            <tr key={slide.id}>
              <CeldaPrincipal
                titulo={slide.titulo?.trim() || slide.noticia?.titulo || "Sin título"}
                imagen={slide.imagenUrl}
                imagenAncha
              />
              <td>{slide.noticia ? slide.noticia.titulo : "Sin nota"}</td>
              <td>{slide.orden}</td>
              <td>
                <EstadoLista tono={slide.activo ? "activo" : "neutro"}>
                  {slide.activo ? "Visible" : "Oculta"}
                </EstadoLista>
              </td>
              <td className="num">
                <div className="tabla-acciones">
                  <AccionEditar href={`/admin/noticias/carrusel/${slide.id}`} />
                  <AccionEliminar
                    accion={eliminarSlide}
                    id={slide.id}
                    nombre={slide.titulo?.trim() || slide.noticia?.titulo || "esta imagen"}
                  />
                </div>
              </td>
            </tr>
          ))}
        />
      )}
    </div>
  );
}
