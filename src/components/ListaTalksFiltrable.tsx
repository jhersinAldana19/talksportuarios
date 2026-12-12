"use client";

import { useDeferredValue, useEffect, useState } from "react";
import { Buscador } from "@/components/Buscador";
import { SelectorMarca } from "@/components/SelectorMarca";
import { ui } from "@/i18n/interfaz";
import { ETIQUETA_SERIE } from "@/lib/formato";
import type { Idioma } from "@/lib/idioma";
import { TalkCard, type TalkResumen } from "./TalkCard";
import type { Serie } from "@/generated/prisma/enums";

const POR_PAGINA = 12;

type Orden = "recientes" | "antiguos";

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

function coincideBusqueda(talk: TalkResumen, consulta: string) {
  if (!consulta) return true;
  const q = normalizar(consulta);
  const enTitulo = normalizar(talk.titulo).includes(q);
  const enInvitados = talk.invitados.some((i) => normalizar(i.nombre).includes(q));
  return enTitulo || enInvitados;
}

function ordenarTalks(lista: TalkResumen[], orden: Orden) {
  return [...lista].sort((a, b) => {
    const cmp = a.fechaPublicacion.localeCompare(b.fechaPublicacion);
    return orden === "recientes" ? -cmp : cmp;
  });
}

function anioDe(talk: TalkResumen) {
  return talk.fechaPublicacion.slice(0, 4);
}

// Todos los Talks llegan renderizados en el HTML (SEO); el filtro solo oculta/muestra en el navegador.
// Un enlace /talks#TALKS (o la otra serie) deja esa serie activa al abrir la página.
export function ListaTalksFiltrable({ talks, idioma }: { talks: TalkResumen[]; idioma: Idioma }) {
  const t = ui(idioma);
  const opcionesOrden = [
    { valor: "recientes" as const, texto: t.masRecientes },
    { valor: "antiguos" as const, texto: t.masAntiguos },
  ];
  const [serie, setSerie] = useState<Serie | "TODAS">("TODAS");
  const [orden, setOrden] = useState<Orden>("recientes");
  const [busqueda, setBusqueda] = useState("");
  const [limite, setLimite] = useState(POR_PAGINA);
  const busquedaDiferida = useDeferredValue(busqueda);

  useEffect(() => {
    function leerHash() {
      const valor = window.location.hash.slice(1);
      if (valor in ETIQUETA_SERIE) setSerie(valor as Serie);
    }
    leerHash();
    window.addEventListener("hashchange", leerHash);
    return () => window.removeEventListener("hashchange", leerHash);
  }, []);

  // Al cambiar un filtro se vuelve a la primera página. Se ajusta durante el render
  // (patrón recomendado por React) en lugar de un useEffect que provoca un render extra.
  const claveFiltros = `${serie}|${busquedaDiferida}|${orden}`;
  const [clavePrevia, setClavePrevia] = useState(claveFiltros);
  if (claveFiltros !== clavePrevia) {
    setClavePrevia(claveFiltros);
    setLimite(POR_PAGINA);
  }

  const seriesPresentes = (Object.keys(ETIQUETA_SERIE) as Serie[]).filter((s) =>
    talks.some((t) => t.serie === s),
  );

  const porBusqueda = talks.filter((t) => coincideBusqueda(t, busquedaDiferida));

  const opciones: { valor: Serie | "TODAS"; texto: string; cantidad: number }[] = [
    { valor: "TODAS" as const, texto: t.todas, cantidad: porBusqueda.length },
    ...seriesPresentes.map((s) => ({
      valor: s,
      texto: t.serie(s),
      cantidad: porBusqueda.filter((t) => t.serie === s).length,
    })),
  ];

  const filtrados = ordenarTalks(
    porBusqueda.filter((t) => serie === "TODAS" || t.serie === serie),
    orden,
  );
  const visiblesSlug = new Set(filtrados.slice(0, limite).map((t) => t.slug));
  const todosOrdenados = ordenarTalks(talks, orden);

  const anios: string[] = [];
  for (const talk of todosOrdenados) {
    const anio = anioDe(talk);
    if (!anios.includes(anio)) anios.push(anio);
  }

  const hayMas = limite < filtrados.length;

  return (
    <div className="lista-talks">
      <style>{`
        .lista-talks { display: flex; flex-direction: column; gap: 1.15rem; }
        .lista-talks-encabezado { display: flex; flex-direction: column; gap: 0.9rem; }
        .lista-talks-encabezado h1 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 300;
          line-height: 1.15;
          color: var(--titulo);
        }
        .lista-talks-controles { display: grid; gap: 0.65rem; }
        .lista-talks-buscar { flex: 1; }
        .lista-talks-orden > button { margin-top: 0; }
        .lista-talks-anio {
          margin: 0 0 1rem;
          padding-bottom: 0.55rem;
          border-bottom: 1px solid var(--borde);
          font-size: 1.35rem;
          font-weight: 300;
          letter-spacing: 0;
          color: var(--titulo);
        }
        .lista-talks-bloque + .lista-talks-bloque { margin-top: 2.25rem; }
        .lista-talks-mas { align-self: center; margin-top: 0.5rem; }
        .talk-tarjeta {
          display: flex;
          width: 100%;
          background: var(--superficie);
          border: 1px solid var(--borde);
          border-radius: 3px;
          overflow: hidden;
        }
        .talk-tarjeta a {
          display: flex;
          flex-direction: column;
          width: 100%;
          color: inherit;
          text-decoration: none;
        }
        .talk-cuerpo { padding: 1.05rem 1.15rem 1.15rem; }
        .talk-cabeza {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 0.7rem;
        }
        .talk-identidad { min-width: 0; }
        .talk-tarjeta h3 {
          margin: 0;
          font-size: 1.0625rem;
          font-weight: 500;
          line-height: 1.3;
          color: var(--titulo);
        }
        .talk-tarjeta a:hover h3 { color: var(--color-magenta); }
        .talk-serie {
          margin: 0.3rem 0 0;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.35;
          color: color-mix(in srgb, var(--texto) 62%, transparent);
        }
        .talk-patrocinio {
          margin: 0.45rem 0 0;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.3;
          color: var(--color-magenta);
        }
        .talk-cuando {
          display: flex;
          flex: none;
          flex-direction: row;
          align-items: center;
          gap: 0.9rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .talk-cuando li,
        .talk-invitado {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.35;
          color: color-mix(in srgb, var(--texto) 68%, transparent);
          white-space: nowrap;
        }
        .talk-invitado {
          align-items: flex-start;
          margin: 0.75rem 0 0;
          white-space: normal;
        }
        .talk-cuando svg,
        .talk-invitado svg { width: 0.95rem; height: 0.95rem; flex: none; }
        .talk-invitado svg { margin-top: 0.12rem; }
        @media (min-width: 640px) {
          .talk-cabeza {
            flex-direction: row;
            align-items: flex-start;
            justify-content: space-between;
            gap: 1rem;
          }
          .talk-cuando {
            flex-direction: column;
            align-items: flex-end;
            gap: 0.35rem;
            margin-top: 0.15rem;
          }
          .lista-talks-encabezado {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: 1.5rem;
          }
          .lista-talks-encabezado h1 { font-size: 2.25rem; }
          .lista-talks-controles {
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: flex-end;
            gap: 0.65rem;
            max-width: 34rem;
          }
          .lista-talks-buscar { flex: 1; }
          .lista-talks-orden.selector-marca { width: 11.5rem; }
        }
      `}</style>

      <div className="lista-talks-encabezado">
        <h1>{t.talks}</h1>
        <div className="lista-talks-controles">
          <Buscador
            clase="lista-talks-buscar"
            value={busqueda}
            onChange={setBusqueda}
            placeholder={t.tituloOInvitado}
            etiqueta={t.buscar}
          />
          <SelectorMarca
            etiqueta={t.orden}
            clase="lista-talks-orden"
            valor={orden}
            onChange={(siguiente) => setOrden(siguiente as Orden)}
            opciones={opcionesOrden}
          />
        </div>
      </div>

      <div role="group" aria-label={t.filtrarSerie} className="flex flex-wrap gap-x-6 gap-y-1 border-b border-borde">
        {opciones.map((o) => {
          const activa = serie === o.valor;
          return (
            <button
              key={o.valor}
              type="button"
              onClick={() => setSerie(o.valor)}
              aria-pressed={activa}
              className={`-mb-px border-b-2 px-1 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-magenta ${
                activa ? "border-magenta text-titulo" : "border-transparent text-texto/70 hover:text-titulo"
              }`}
            >
              {o.texto}{" "}
              <span className={activa ? "opacity-70" : "text-texto/50"}>({o.cantidad})</span>
            </button>
          );
        })}
      </div>

      {filtrados.length === 0 ? (
        <p className="text-texto/75">{t.sinTalks}</p>
      ) : null}

      <div>
        {anios.map((anio) => {
          const delAnio = todosOrdenados.filter((t) => anioDe(t) === anio);
          const hayVisible = delAnio.some((t) => visiblesSlug.has(t.slug));
          return (
            <section key={anio} className="lista-talks-bloque" hidden={!hayVisible}>
              <h2 className="lista-talks-anio">{anio}</h2>
              <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {delAnio.map((talk, i) => (
                  <li key={talk.slug} hidden={!visiblesSlug.has(talk.slug)} className="flex">
                    <TalkCard talk={talk} idioma={idioma} prioridad={anio === anios[0] && i < 3} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {hayMas ? (
        <button
          type="button"
          className="boton lista-talks-mas"
          onClick={() => setLimite((n) => n + POR_PAGINA)}
        >
          {t.verMas}
        </button>
      ) : null}
    </div>
  );
}
