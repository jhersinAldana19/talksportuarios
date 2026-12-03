import type { Metadata } from "next";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { FormularioCarrusel } from "@/components/admin/FormularioCarrusel";

export const metadata: Metadata = { title: "Adjuntar imágenes al hero" };

export default function PaginaNuevaImagenCarrusel() {
  return (
    <div>
      <EncabezadoAdmin
        titulo="Adjuntar imágenes"
        volver={{ href: "/admin/noticias/carrusel", texto: "Hero" }}
        descripcion="Solo la foto. En la página no se escribe nada encima."
      />
      <FormularioCarrusel slide={null} />
    </div>
  );
}
