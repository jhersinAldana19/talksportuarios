import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { EsqueletoFormulario } from "@/components/admin/EsqueletoAdmin";
import { Avatar } from "@/components/admin/Avatar";
import { FormularioEditarUsuario } from "@/components/admin/FormularioEditarUsuario";
import { exigirAdmin } from "@/lib/sesion";
import { obtenerAdminPorId } from "@/services/admins";

export const metadata: Metadata = { title: "Editar usuario" };

export default function PaginaEditarUsuario({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<EsqueletoFormulario />}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, sesion] = await Promise.all([params, exigirAdmin()]);
  // La cuenta propia tiene su página, que pide la contraseña actual para cambiarla.
  if (id === sesion.user.id) redirect("/admin/configuracion/cuenta");
  const usuario = await obtenerAdminPorId(id);
  if (!usuario) notFound();

  return (
    <section>
      <Link href="/admin/configuracion/acceso" className="enlace">
        ← Volver a Acceso
      </Link>
      <div className="mt-4 flex items-center gap-4">
        <Avatar nombre={usuario.nombre} fotoUrl={usuario.fotoUrl} tamaño="medio" />
        <div>
          <h2 className="text-lg font-semibold text-titulo">{usuario.nombre}</h2>
          <p className="text-sm text-texto/80">{usuario.email}</p>
        </div>
      </div>
      <FormularioEditarUsuario usuario={usuario} />
    </section>
  );
}
