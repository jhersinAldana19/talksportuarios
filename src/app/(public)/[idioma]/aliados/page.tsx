import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ui } from "@/i18n/interfaz";
import { idiomaDe, ruta, type Idioma, type ParamsIdioma } from "@/lib/idioma";
import { metas } from "@/lib/metas";
import { SITIO } from "@/lib/sitio";
import { listarAliadosPublicados } from "@/services/aliados";
import { traducirTexto } from "@/services/traduccion";

export const instant = false;

export async function generateMetadata({ params }: ParamsIdioma): Promise<Metadata> {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  return metas(idioma, "/aliados", t.aliados, t.descripcionAliados);
}

export default async function AliadosPage({ params }: ParamsIdioma) {
  const idioma = idiomaDe((await params).idioma);
  const t = ui(idioma);
  const publicados = await listarAliadosPublicados();
  const aliados = await Promise.all(
    publicados.map(async (aliado) => ({
      ...aliado,
      frase: aliado.frase ? await traducirTexto(idioma, aliado.frase) : aliado.frase,
    })),
  );

  const listado = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t.aliados,
    itemListElement: aliados.flatMap((aliado, indice) =>
      aliado.slug
        ? [
            {
              "@type": "ListItem",
              position: indice + 1,
              item: {
                "@type": "Organization",
                name: aliado.nombre,
                url: `${SITIO.url}${ruta(idioma, `/aliados/${aliado.slug}`)}`,
              },
            },
          ]
        : [],
    ),
  };

  return (
    <div className="pagina-aliados mx-auto max-w-4xl px-4">
      <style>{`
        .pagina-aliados {
          padding-top: 3.25rem;
          padding-bottom: 4.5rem;
        }
        .pagina-aliados > header {
          margin-bottom: 2.75rem;
        }
        .pagina-aliados > header h1 {
          font-size: 2rem;
          line-height: 1.15;
          letter-spacing: -0.02em;
        }
        .pagina-aliados > header p {
          margin-top: 1rem;
          max-width: 36rem;
          line-height: 1.65;
        }
        .aliado-destacado {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1.75rem;
          background: var(--panel);
          padding: 2rem 1.5rem;
          color: inherit;
          text-decoration: none;
        }
        .aliado-destacado:focus-visible {
          outline: 2px solid var(--color-magenta);
          outline-offset: 4px;
        }
        .aliado-destacado img {
          height: 4.5rem;
          width: auto;
          max-width: 14rem;
          object-fit: contain;
        }
        .aliado-destacado .nombre {
          display: block;
          font-size: 1.5rem;
          font-weight: 500;
          line-height: 1.25;
          letter-spacing: -0.02em;
          color: var(--titulo);
        }
        .aliado-destacado .frase {
          display: block;
          margin-top: 0.45rem;
          max-width: 34rem;
          font-size: 1rem;
          font-weight: 400;
          line-height: 1.5;
          letter-spacing: 0;
          color: color-mix(in srgb, var(--texto) 72%, transparent);
        }
        .aliado-destacado:hover .nombre,
        .aliado-destacado:hover .titulo {
          color: var(--color-magenta);
        }
        .aliado-destacado .titulo {
          display: block;
          font-size: 1.35rem;
          font-weight: 500;
          line-height: 1.45;
          letter-spacing: -0.02em;
          color: var(--titulo);
        }
        .aliado-destacado .patrocinado {
          display: block;
          margin-top: 0.85rem;
          color: var(--color-magenta);
        }
        .aliados-lista {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        @media (min-width: 640px) {
          .pagina-aliados {
            padding-top: 4rem;
            padding-bottom: 5.5rem;
          }
          .pagina-aliados > header h1 { font-size: 2.35rem; }
          .aliado-destacado {
            flex-direction: row;
            align-items: center;
            gap: 2.5rem;
            padding: 2.5rem 2.25rem;
          }
          .aliado-destacado img {
            height: 5.5rem;
            max-width: 16rem;
          }
          .aliado-destacado .nombre,
          .aliado-destacado .titulo { font-size: 1.85rem; }
        }
      `}</style>
      {aliados.length > 0 && <JsonLd datos={listado} />}

      <header>
        <h1 className="font-light text-titulo">{t.aliados}</h1>
        <p className="text-texto/80">{t.aliadosBajada}</p>
      </header>

      {aliados.length > 0 ? (
        <Listado aliados={aliados} idioma={idioma} />
      ) : (
        <p className="text-texto/75">{t.aliadosVacio}</p>
      )}
    </div>
  );
}

function Listado({
  aliados,
  idioma,
}: {
  aliados: Awaited<ReturnType<typeof listarAliadosPublicados>>;
  idioma: Idioma;
}) {
  return (
    <ul className="aliados-lista">
      {aliados.map((aliado) => (
        <li key={aliado.id}>
          <Tarjeta aliado={aliado} idioma={idioma} />
        </li>
      ))}
    </ul>
  );
}

function Tarjeta({
  aliado,
  idioma,
}: {
  aliado: Awaited<ReturnType<typeof listarAliadosPublicados>>[number];
  idioma: Idioma;
}) {
  const t = ui(idioma);
  return (
    <Link href={ruta(idioma, `/aliados/${aliado.slug}`)} className="aliado-destacado group">
      {aliado.logoUrl && <img src={aliado.logoUrl} alt="" />}
      <span className="min-w-0">
        {aliado.frase ? (
          <>
            <span className="nombre">{aliado.nombre}</span>
            <span className="frase">{aliado.frase}</span>
          </>
        ) : (
          <span className="titulo">{aliado.nombre}</span>
        )}
        {aliado.relacionComercial && <span className="patrocinado">{t.contenidoPatrocinado}</span>}
      </span>
    </Link>
  );
}
