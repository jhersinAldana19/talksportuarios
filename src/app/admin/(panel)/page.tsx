import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EsqueletoInicio } from "@/components/admin/EsqueletoAdmin";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { GraficoVisitasTalks } from "@/components/admin/GraficoVisitasTalks";
import {
  IconoEventos,
  IconoInvitados,
  IconoNoticias,
  IconoPartners,
  IconoTalks,
} from "@/components/admin/iconos-panel";
import { contarInvitadosAdmin } from "@/services/invitados";
import { contarEventosAdmin } from "@/services/eventos";
import { contarNoticiasAdmin, visitasNoticiasPorAnioAdmin } from "@/services/noticias";
import { contarPartnersAdmin } from "@/services/partners";
import { contarTalksAdmin, visitasPorAnioAdmin } from "@/services/talks";

export const metadata: Metadata = { title: "Panel" };

export default function PaginaInicio() {
  return (
    <Suspense fallback={<EsqueletoInicio />}>
      <Inicio />
    </Suspense>
  );
}

async function Inicio() {
  const [talks, eventos, invitados, partners, visitas, noticias, visitasNoticias] = await Promise.all([
    contarTalksAdmin(),
    contarEventosAdmin(),
    contarInvitadosAdmin(),
    contarPartnersAdmin(),
    visitasPorAnioAdmin(),
    contarNoticiasAdmin(),
    visitasNoticiasPorAnioAdmin(),
  ]);

  const fichas = [
    {
      href: "/admin/talks",
      nombre: "Talks",
      numero: talks.publicados,
      unidad: "publicados",
      detalle: `${talks.borradores} en borrador`,
      Icono: IconoTalks,
    },
    {
      href: "/admin/eventos",
      nombre: "Eventos",
      numero: eventos.publicados,
      unidad: "publicados",
      detalle: `${eventos.borradores} en borrador`,
      Icono: IconoEventos,
    },
    {
      href: "/admin/noticias",
      nombre: "Noticias",
      numero: noticias.publicados,
      unidad: noticias.publicados === 1 ? "publicada" : "publicadas",
      detalle: `${noticias.borradores} en borrador`,
      Icono: IconoNoticias,
    },
    {
      href: "/admin/invitados",
      nombre: "Invitados",
      numero: invitados,
      unidad: invitados === 1 ? "registrado" : "registrados",
      detalle: "Personas de los Talks",
      Icono: IconoInvitados,
    },
    {
      href: "/admin/partners",
      nombre: "Partners",
      numero: partners.activos,
      unidad: "visibles",
      detalle: `${partners.ocultos} ${partners.ocultos === 1 ? "oculto" : "ocultos"}`,
      Icono: IconoPartners,
    },
  ];

  return (
    <div>
      <style>{`
        .fichas {
          display: grid;
          gap: 1rem;
          margin-top: 1.35rem;
          grid-template-columns: 1fr;
        }
        .ficha {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          background: #ffffff;
          border: 0;
          border-radius: 0;
          padding: 1.35rem 1.4rem 1.45rem;
          color: inherit;
          text-decoration: none;
        }
        .dark .ficha {
          background: var(--superficie);
          border-color: rgb(254 253 253 / 0.12);
        }
        .ficha:hover { background: #f7f7fb; }
        .ficha:focus-visible { outline: 2px solid var(--color-magenta); outline-offset: 3px; }
        .ficha-cabeza { display: flex; align-items: center; gap: 0.4rem; }
        .ficha-icono {
          display: inline-flex;
          width: 0.95rem;
          height: 0.95rem;
          flex: none;
          color: #656565;
        }
        .ficha-nombre {
          font-size: 0.8125rem;
          font-weight: 500;
          line-height: 1.2;
          color: #656565;
        }
        .ficha:hover .ficha-nombre,
        .ficha:hover .ficha-icono { color: var(--color-magenta); }
        .ficha-cifra {
          display: flex;
          align-items: baseline;
          gap: 0.4rem;
          margin-top: 0.95rem;
        }
        .ficha-numero {
          font-size: 2.25rem;
          line-height: 0.9;
          font-weight: 500;
          letter-spacing: -0.03em;
          font-variant-numeric: tabular-nums;
          color: var(--titulo);
        }
        .ficha-unidad {
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.2;
          color: #656565;
        }
        .ficha-detalle {
          margin-top: 0.35rem;
          font-size: 0.75rem;
          font-weight: 400;
          line-height: 1.3;
          color: #a1a1a1;
        }
        .dark .ficha-nombre,
        .dark .ficha-icono,
        .dark .ficha-unidad { color: rgb(254 253 253 / 0.62); }
        .dark .ficha-detalle { color: rgb(254 253 253 / 0.42); }
        .dark .ficha:hover .ficha-nombre,
        .dark .ficha:hover .ficha-icono { color: var(--color-magenta); }
        @media (min-width: 720px) {
          .fichas { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (min-width: 1100px) {
          .fichas { grid-template-columns: repeat(5, minmax(0, 1fr)); }
        }
      `}</style>
      <EncabezadoAdmin
        titulo="Panel"
        accion={
          <Link href="/admin/talks/nuevo" className="boton">
            Nuevo Talk
          </Link>
        }
      />
      <div className="fichas">
        {fichas.map((ficha) => (
          <Link key={ficha.href} href={ficha.href} className="ficha">
            <span className="ficha-cabeza">
              <span className="ficha-icono">
                <ficha.Icono />
              </span>
              <span className="ficha-nombre">{ficha.nombre}</span>
            </span>
            <span className="ficha-cifra">
              <span className="ficha-numero">{ficha.numero}</span>
              <span className="ficha-unidad">{ficha.unidad}</span>
            </span>
            <span className="ficha-detalle">{ficha.detalle}</span>
          </Link>
        ))}
      </div>

      <GraficoVisitasTalks anios={visitas.anios} titulo="Talks" />
      <GraficoVisitasTalks
        anios={visitasNoticias.anios.map((anio) => ({ anio: anio.anio, total: anio.total, talks: anio.noticias }))}
        titulo="Noticias"
        unidad={{ uno: "noticia", varios: "noticias" }}
        rutaBase="/admin/noticias"
        vacio="Todavía no hay noticias publicadas."
        color="#252875"
        colorCero="#BABBE0"
        idTitulo="grafico-visitas-noticias"
        publicado="publicadas"
      />
    </div>
  );
}
