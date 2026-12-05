import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { connection } from "next/server";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioCarrusel } from "@/components/admin/FormularioCarrusel";
import { obtenerSlideAdmin } from "@/services/carrusel";

export const metadata: Metadata = { title: "Editar imagen del carrusel" };

export default function PaginaEditarSlide({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<EsqueletoFormulario />}>
      <Editar params={params} />
    </Suspense>
  );
}

async function Editar({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const slide = await obtenerSlideAdmin(id);
  if (!slide) notFound();

  return (
    <div>
      <EncabezadoAdmin titulo="Editar imagen" volver={{ href: "/admin/noticias/carrusel", texto: "Hero" }} />
      <FormularioCarrusel
        slide={{
          id: slide.id,
          imagenUrl: slide.imagenUrl,
          titulo: "",
          noticiaId: "",
          orden: slide.orden,
          activo: slide.activo,
        }}
      />
    </div>
  );
}
