import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoCampos } from "@/components/admin/EsqueletoAdmin";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioDestacado } from "@/components/admin/FormularioDestacado";
import { opcionesDestacadoFormulario } from "@/services/destacados";

export const metadata: Metadata = { title: "Nuevo destacado" };

export default function PaginaNuevoDestacado() {
  return (
    <div>
      <EncabezadoAdmin
        titulo="Nuevo destacado"
        volver={{ href: "/admin/destacados", texto: "Destacados" }}
        descripcion="Se mostrará en el carrusel del inicio si está activo y dentro de la vigencia."
      />
      <Suspense fallback={<EsqueletoCampos />}>
        <FormularioNuevo />
      </Suspense>
    </div>
  );
}

async function FormularioNuevo() {
  const opciones = await opcionesDestacadoFormulario();
  return <FormularioDestacado destacado={null} opciones={opciones} />;
}
