import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioArticulo } from "@/components/admin/FormularioArticulo";
import { fechaISOLima } from "@/lib/formato";
import { obtenerArticuloAdmin } from "@/services/articulos";

export const metadata: Metadata = { title: "Editar artículo" };

export default function PaginaEditarArticulo({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<EsqueletoFormulario />}>
      <Editar params={params} />
    </Suspense>
  );
}

async function Editar({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const articulo = await obtenerArticuloAdmin(id);
  if (!articulo) notFound();

  return (
    <div>
      <EncabezadoAdmin titulo="Editar artículo" volver={{ href: "/admin/voces", texto: "Voces del sector" }} />
      <FormularioArticulo
        articulo={{
          id: articulo.id,
          titulo: articulo.titulo,
          slug: articulo.slug,
          extracto: articulo.extracto ?? "",
          contenido: articulo.contenido,
          fecha: fechaISOLima(articulo.fechaPublicacion),
          autor: articulo.autor,
          estado: articulo.estado,
          patrocinado: articulo.patrocinado,
          imagenes: articulo.imagenes.map((img) => ({ url: img.url, esPortada: img.esPortada })),
        }}
      />
    </div>
  );
}
