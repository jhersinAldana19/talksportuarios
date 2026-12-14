import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioArticulo } from "@/components/admin/FormularioArticulo";
import { fechaISOLima } from "@/lib/formato";

export const metadata: Metadata = { title: "Nuevo artículo" };

export default function PaginaNuevoArticulo() {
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
      <EncabezadoAdmin titulo="Nuevo artículo" volver={{ href: "/admin/voces", texto: "Voces del sector" }} />
      <FormularioArticulo
        articulo={{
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
