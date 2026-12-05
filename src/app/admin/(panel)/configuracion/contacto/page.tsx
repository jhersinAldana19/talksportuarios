import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { FormularioContactoSitio } from "@/components/admin/FormularioContactoSitio";
import { SECCIONES_CONFIGURACION } from "@/components/admin/secciones-configuracion";
import { obtenerContactoAdmin } from "@/services/configuracion";

export const metadata: Metadata = { title: "Contacto del sitio" };

const seccion = SECCIONES_CONFIGURACION.find((s) => s.id === "contacto")!;

export default function PaginaContactoSitio({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  return (
    <Suspense fallback={<EsqueletoFormulario />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const [{ ok }, contacto] = await Promise.all([searchParams, obtenerContactoAdmin()]);

  return (
    <section>
      <p className="max-w-prose text-texto/80">{seccion.descripcion}</p>
      <FormularioContactoSitio
        contacto={contacto}
        mensajeOk={ok === "guardado" ? "Listo. El sitio público ya usa estos datos." : undefined}
      />
    </section>
  );
}
