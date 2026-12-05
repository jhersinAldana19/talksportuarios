import Image from "next/image";
import Link from "next/link";
import { etiquetaSerieEdicion, formatearDuracion, miniaturaYoutube, partesFecha } from "@/lib/formato";
import type { Serie } from "@/generated/prisma/enums";

// Datos mínimos que necesita la tarjeta (objetos planos: también se usa desde un Client Component).
export type TalkResumen = {
  slug: string;
  titulo: string;
  serie: Serie;
  edicion: number | null;
  youtubeId: string;
  duracionMin: number;
  fechaPublicacion: string; // AAAA-MM-DD (Lima): orden, años y la fecha de la tarjeta
  patrocinado: boolean;
  invitados: { nombre: string }[];
};

export function TalkCard({ talk, prioridad = false }: { talk: TalkResumen; prioridad?: boolean }) {
  // Mediodía Lima: misma fecha civil que fechaPublicacion (YouTube), sin new Date() "ahora".
  const fecha = new Date(`${talk.fechaPublicacion}T12:00:00-05:00`);
  const { dia, mes } = partesFecha(fecha);

  return (
    <article className="flex w-full">
      <Link
        href={`/talks/${talk.slug}`}
        className="flex w-full flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-magenta"
      >
        {/* hqdefault.jpg es 4:3 con bandas negras; 16:9 las recorta y deja el afiche. */}
        <div className="relative aspect-video overflow-hidden bg-marino/10">
          <Image
            src={miniaturaYoutube(talk.youtubeId)}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
            priority={prioridad}
          />
        </div>
        <div className="grid flex-1 grid-cols-[4.5rem_1fr] gap-3 bg-panel px-4 py-5">
          <p className="text-titulo">
            <time dateTime={talk.fechaPublicacion}>
              <span className="block text-4xl font-light leading-none">{dia}</span>
              <span className="mt-1 block text-sm">{mes.toLocaleLowerCase("es-PE")}</span>
            </time>
          </p>
          <div className="flex min-w-0 flex-col">
            <h3 className="font-medium leading-snug text-titulo">{talk.titulo}</h3>
            <p className="mt-2 text-sm leading-relaxed text-texto/70">
              {etiquetaSerieEdicion(talk.serie, talk.edicion)}, {formatearDuracion(talk.duracionMin)}
            </p>
            {talk.invitados.length > 0 && (
              <p className="mt-1 text-sm text-texto/80">
                Con {talk.invitados.map((i) => i.nombre).join(", ")}
              </p>
            )}
            {talk.patrocinado && (
              <p className="mt-2 text-sm text-magenta">Contenido patrocinado</p>
            )}
            <span className="enlace mt-auto pt-6">Ver el Talk</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
