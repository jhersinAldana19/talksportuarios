import type { Metadata } from "next";
import { ListaTalksFiltrable } from "@/components/ListaTalksFiltrable";
import type { TalkResumen } from "@/components/TalkCard";
import { ui } from "@/i18n/interfaz";
import { fechaISOLima } from "@/lib/formato";
import { idiomaDe, type ParamsIdioma } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { listarTalksPublicados } from "@/services/talks";
import { traducirTexto } from "@/services/traduccion";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/talks", t.talks, t.descripcionTalks);
}

export default async function TalksPage({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const talks = await listarTalksPublicados();

  const resumen: TalkResumen[] = await Promise.all(
    talks.map(async (t) => ({
      slug: t.slug,
      titulo: await traducirTexto(idioma, t.titulo),
      serie: t.serie,
      edicion: t.edicion,
      youtubeId: t.youtubeId,
      duracionMin: t.duracionMin,
      fechaPublicacion: fechaISOLima(t.fechaPublicacion),
      patrocinado: t.patrocinado,
      invitados: t.invitados.map((i) => ({ nombre: i.nombre })),
    })),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <ListaTalksFiltrable talks={resumen} idioma={idioma} />
    </div>
  );
}
