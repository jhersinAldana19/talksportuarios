import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsAppFlotante } from "@/components/WhatsAppFlotante";
import { obtenerContacto, obtenerMarca } from "@/services/configuracion";

// Todo el sitio público debe salir completo en el HTML (los rastreadores de IA no
// ejecutan JS). Con 'navigation', el build FALLA si alguna página pública depende de
// datos sin caché o de la petición: es la garantía de la regla 1 de CLAUDE.md.
export const ensureStatic = "navigation";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const [marca, contacto] = await Promise.all([obtenerMarca(), obtenerContacto()]);

  return (
    <>
      <Header
        logoContrasteUrl={marca.logoContrasteUrl}
        youtubeUrl={contacto.youtubeUrl}
        linkedinUrl={contacto.linkedinUrl}
        whatsappUrl={contacto.whatsappUrl}
      />
      <main className="flex flex-1 flex-col bg-superficie">{children}</main>
      <Footer
        logoContrasteUrl={marca.logoContrasteUrl}
        youtubeUrl={contacto.youtubeUrl}
        linkedinUrl={contacto.linkedinUrl}
        whatsappUrl={contacto.whatsappUrl}
      />
      <WhatsAppFlotante href={contacto.whatsappUrl} />
    </>
  );
}
