import type { Metadata } from "next";
import Link from "next/link";
import { formatearFecha } from "@/lib/formato";
import { extractoDe, listarNoticiasPublicadas, portadaDe } from "@/services/noticias";

export const metadata: Metadata = {
  title: "Noticias",
  description:
    "Notas de Talks Portuarios sobre el sector marítimo-portuario peruano: visitas, encuentros y lo que ocurre en la comunidad.",
  alternates: { canonical: "/noticias" },
  openGraph: { url: "/noticias" },
};

export default async function PaginaNoticias() {
  const noticias = await listarNoticiasPublicadas();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <h1 className="text-3xl font-light text-titulo sm:text-4xl">Noticias</h1>
      <p className="mt-3 max-w-2xl text-base text-texto">
        Lo que ocurre en la comunidad: visitas, encuentros y el sector marítimo-portuario.
      </p>

      {noticias.length === 0 ? (
        <p className="mt-10 text-texto/70">Todavía no hay notas publicadas.</p>
      ) : (
        <ul className="mt-8 border-t border-borde">
          {noticias.map((noticia) => {
            const portada = portadaDe(noticia.imagenes);
            return (
              <li key={noticia.id} className="border-b border-borde">
                <Link href={`/noticias/${noticia.slug}`} className="flex gap-4 py-5 sm:gap-6">
                  {portada ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={portada} alt="" className="h-20 w-28 shrink-0 rounded-[3px] object-cover sm:h-24 sm:w-36" />
                  ) : null}
                  <span className="min-w-0">
                    <time dateTime={noticia.fechaPublicacion.toISOString()} className="text-sm text-texto/70">
                      {formatearFecha(noticia.fechaPublicacion)}
                    </time>
                    <span className="mt-1 block text-lg font-medium text-titulo">{noticia.titulo}</span>
                    <span className="mt-1 block text-sm text-texto/80">{extractoDe(noticia)}</span>
                    {noticia.patrocinado ? (
                      <span className="mt-2 block text-sm text-magenta">Contenido patrocinado</span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
