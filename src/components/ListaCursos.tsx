import Link from "next/link";
import { ui } from "@/i18n/interfaz";
import { ruta, type Idioma } from "@/lib/idioma";
import { enlaceConUtm } from "@/lib/utm";

export type CursoRecomendado = {
  id: string;
  slug: string;
  titulo: string;
  url: string;
  resumen: string | null;
  aliadoNombre?: string;
  aliadoSlug?: string | null;
  relacionComercial: boolean;
};

export function ListaCursos({
  cursos,
  campana,
  idioma,
  programa = false,
}: {
  cursos: CursoRecomendado[];
  campana: string;
  idioma: Idioma;
  programa?: boolean;
}) {
  if (!programa) {
    return (
      <ul className="mt-4 border-t border-borde">
        {cursos.map((curso) => (
          <FilaCurso key={curso.id} curso={curso} campana={campana} idioma={idioma} conEnlace />
        ))}
      </ul>
    );
  }

  const [primero, ...resto] = cursos;
  if (!primero) return null;

  return (
    <div className="mt-8">
      <CursoPrincipal curso={primero} campana={campana} idioma={idioma} />
      {resto.length > 0 && (
        <ul className="mt-8 border-t border-borde">
          {resto.map((curso) => (
            <FilaCurso key={curso.id} curso={curso} campana={campana} idioma={idioma} />
          ))}
        </ul>
      )}
    </div>
  );
}

function CursoPrincipal({ curso, campana, idioma }: { curso: CursoRecomendado; campana: string; idioma: Idioma }) {
  const t = ui(idioma);
  const rel = curso.relacionComercial ? "sponsored noopener" : "noopener";
  return (
    <article>
      <h3 className="text-2xl font-light leading-snug text-titulo">{curso.titulo}</h3>
      {curso.resumen && <p className="mt-3 max-w-prose leading-relaxed text-texto/75">{curso.resumen}</p>}
      <Aliado curso={curso} idioma={idioma} />
      {curso.relacionComercial && <p className="mt-2 text-sm text-magenta">{t.contenidoPatrocinado}</p>}
      <a href={enlaceConUtm(curso.url, campana, curso.slug)} target="_blank" rel={rel} className="enlace mt-6">
        {t.verCurso}
      </a>
    </article>
  );
}

function FilaCurso({
  curso,
  campana,
  idioma,
  conEnlace = false,
}: {
  curso: CursoRecomendado;
  campana: string;
  idioma: Idioma;
  conEnlace?: boolean;
}) {
  const t = ui(idioma);
  const rel = curso.relacionComercial ? "sponsored noopener" : "noopener";
  return (
    <li
      className={
        conEnlace
          ? "flex flex-col gap-3 border-b border-borde py-4 sm:flex-row sm:items-baseline sm:justify-between"
          : "border-b border-borde py-5"
      }
    >
      <div className="min-w-0">
        <h3 className="font-medium leading-snug text-titulo">
          {conEnlace ? (
            curso.titulo
          ) : (
            <a
              href={enlaceConUtm(curso.url, campana, curso.slug)}
              target="_blank"
              rel={rel}
              className="hover:text-magenta"
            >
              {curso.titulo}
            </a>
          )}
        </h3>
        {curso.resumen && <p className="mt-1 text-sm text-texto/70">{curso.resumen}</p>}
        <Aliado curso={curso} idioma={idioma} />
        {curso.relacionComercial && <p className="mt-1 text-sm text-magenta">{t.contenidoPatrocinado}</p>}
      </div>
      {conEnlace && (
        <a href={enlaceConUtm(curso.url, campana, curso.slug)} target="_blank" rel={rel} className="enlace shrink-0">
          {t.verCurso}
        </a>
      )}
    </li>
  );
}

function Aliado({ curso, idioma }: { curso: CursoRecomendado; idioma: Idioma }) {
  if (!curso.aliadoSlug || !curso.aliadoNombre) return null;
  return (
    <Link href={ruta(idioma, `/aliados/${curso.aliadoSlug}`)} className="mt-1 block text-sm text-texto/70 hover:text-magenta">
      {curso.aliadoNombre}
    </Link>
  );
}
