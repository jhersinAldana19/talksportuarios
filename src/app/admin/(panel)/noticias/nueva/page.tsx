import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { connection } from "next/server";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioNoticia } from "@/components/admin/FormularioNoticia";
import { fechaISOLima } from "@/lib/formato";

export const metadata: Metadata = { title: "Nueva nota" };

export default function PaginaNuevaNota() {
  return (
    <Suspense fallback={<EsqueletoFormulario />}>
      <Nueva />
    </Suspense>
  );
}

async function Nueva() {
  await connection();
  return (
    <div>
      <EncabezadoAdmin titulo="Nueva nota" volver={{ href: "/admin/noticias", texto: "Noticias" }} />
      <FormularioNoticia
        noticia={{
          titulo: "",
          slug: "",
          extracto: "",
          contenido: "",
          fecha: fechaISOLima(new Date()),
          autor: "Talks Portuarios",
          estado: "BORRADOR",
          patrocinado: false,
          imagenes: [],
        }}
      />
    </div>
  );
}
