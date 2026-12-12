import Image from "next/image";
import Link from "next/link";
import { ui } from "@/i18n/interfaz";
import { etiquetaSerie, formatearDuracion, miniaturaYoutube, partesFecha } from "@/lib/formato";
import { ruta, type Idioma } from "@/lib/idioma";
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

export function TalkCard({
  talk,
  idioma,
  prioridad = false,
}: {
  talk: TalkResumen;
  idioma: Idioma;
  prioridad?: boolean;
}) {
  const t = ui(idioma);
  // Mediodía Lima: misma fecha civil que fechaPublicacion (YouTube), sin new Date() "ahora".
  const fecha = new Date(`${talk.fechaPublicacion}T12:00:00-05:00`);
  const { dia, mes } = partesFecha(fecha, idioma);
  const serie = etiquetaSerie(talk.serie, idioma);
  const edicion = talk.edicion ? t.edicion(talk.edicion) : null;
  const invitados = talk.invitados.map((i) => i.nombre).join(", ");

  return (
    <article className="talk-tarjeta">
      <Link
        href={ruta(idioma, `/talks/${talk.slug}`)}
        className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-magenta"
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
        <div className="talk-cuerpo">
          <div className="talk-cabeza">
            <div className="talk-identidad">
              <h3>{talk.titulo}</h3>
              <p className="talk-serie">
                {serie}
                {edicion ? ` · ${edicion}` : ""}
              </p>
              {talk.patrocinado ? <p className="talk-patrocinio">{t.contenidoPatrocinado}</p> : null}
            </div>
            <ul className="talk-cuando">
              <li>
                <Icono d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z" />
                <time dateTime={talk.fechaPublicacion}>
                  {dia} {idioma === "en" ? mes : mes.toLocaleLowerCase("es-PE")}
                </time>
              </li>
              <li>
                <Icono d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z" />
                <span>{formatearDuracion(talk.duracionMin, idioma)}</span>
              </li>
            </ul>
          </div>
          {invitados ? (
            <p className="talk-invitado">
              <Icono d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z" />
              <span>{invitados}</span>
            </p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}

function Icono({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
