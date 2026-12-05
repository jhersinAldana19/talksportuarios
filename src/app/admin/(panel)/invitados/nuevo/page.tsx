import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioInvitado } from "@/components/admin/FormularioInvitado";

export const metadata: Metadata = { title: "Nuevo invitado" };

export default function PaginaNuevoInvitado() {
  return (
    <Suspense fallback={<EsqueletoFormulario />}>
      <Nuevo />
    </Suspense>
  );
}

function Nuevo() {
  return (
    <div>
      <EncabezadoAdmin titulo="Nuevo invitado" volver={{ href: "/admin/invitados", texto: "Invitados" }} />
      <FormularioInvitado invitado={null} />
    </div>
  );
}
