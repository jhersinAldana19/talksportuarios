import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { connection } from "next/server";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioNoticia } from "@/components/admin/FormularioNoticia";
import { fechaISOLima } from "@/lib/formato";
import { obtenerNoticiaAdmin } from "@/services/noticias";

export const metadata: Metadata = { title: "Editar nota" };

export default function PaginaEditarNota({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<EsqueletoFormulario />}>
      <Editar params={params} />
    </Suspense>
  );
}

async function Editar({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const noticia = await obtenerNoticiaAdmin(id);
  if (!noticia) notFound();

  return (
    <div>
      <EncabezadoAdmin titulo="Editar nota" volver={{ href: "/admin/noticias", texto: "Noticias" }} />
      <FormularioNoticia
        noticia={{
          id: noticia.id,
          titulo: noticia.titulo,
          slug: noticia.slug,
          extracto: noticia.extracto ?? "",
          contenido: noticia.contenido,
          fecha: fechaISOLima(noticia.fechaPublicacion),
          autor: noticia.autor,
          estado: noticia.estado,
          patrocinado: noticia.patrocinado,
          imagenes: noticia.imagenes.map((img) => ({
            url: img.url,
            esPortada: img.esPortada,
            leyenda: img.leyenda,
            alt: img.alt,
          })),
        }}
      />
    </div>
  );
}
