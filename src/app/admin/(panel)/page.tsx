import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { GraficoVisitasTalks } from "@/components/admin/GraficoVisitasTalks";
import { contarInvitadosAdmin } from "@/services/invitados";
import { contarEventosAdmin } from "@/services/eventos";
import { contarNoticiasAdmin } from "@/services/noticias";
import { contarPartnersAdmin } from "@/services/partners";
import { contarTalksAdmin, visitasPorAnioAdmin } from "@/services/talks";

export const metadata: Metadata = { title: "Panel" };

export default function PaginaInicio() {
  return (
    <Suspense fallback={<p className="text-texto">Cargando…</p>}>
      <Inicio />
    </Suspense>
  );
}

async function Inicio() {
  const [talks, eventos, invitados, partners, visitas, noticias] = await Promise.all([
    contarTalksAdmin(),
    contarEventosAdmin(),
    contarInvitadosAdmin(),
    contarPartnersAdmin(),
    visitasPorAnioAdmin(),
    contarNoticiasAdmin(),
  ]);

  const fichas = [
    {
      href: "/admin/talks",
      nombre: "Talks",
      numero: talks.publicados,
      unidad: "publicados",
      detalle: `${talks.borradores} en borrador`,
    },
    {
      href: "/admin/eventos",
      nombre: "Eventos",
      numero: eventos.publicados,
      unidad: "publicados",
      detalle: `${eventos.borradores} en borrador`,
    },
    {
      href: "/admin/noticias",
      nombre: "Noticias",
      numero: noticias.publicados,
      unidad: noticias.publicados === 1 ? "publicada" : "publicadas",
      detalle: `${noticias.borradores} en borrador`,
    },
    {
      href: "/admin/invitados",
      nombre: "Invitados",
      numero: invitados,
      unidad: invitados === 1 ? "registrado" : "registrados",
      detalle: "Personas de los Talks",
    },
    {
      href: "/admin/partners",
      nombre: "Partners",
      numero: partners.activos,
      unidad: "visibles",
      detalle: `${partners.ocultos} ${partners.ocultos === 1 ? "oculto" : "ocultos"}`,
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
          border: 1px solid #ddddef;
          border-radius: 8px;
          padding: 1.35rem 1.4rem 1.45rem;
          color: inherit;
          text-decoration: none;
        }
        .dark .ficha {
          background: var(--superficie);
          border-color: rgb(254 253 253 / 0.12);
        }
        .ficha:hover { border-color: var(--color-marino); }
        .ficha:focus-visible { outline: 2px solid var(--color-magenta); outline-offset: 3px; }
        .ficha:hover .ficha-nombre { color: var(--color-magenta); }
        .ficha-nombre { font-size: 1.05rem; font-weight: 500; color: var(--titulo); }
        .ficha-cifra { display: flex; align-items: baseline; gap: 0.6rem; margin-top: 0.85rem; }
        .ficha-numero {
          font-size: 2.35rem;
          line-height: 0.9;
          font-weight: 500;
          letter-spacing: -0.03em;
          color: var(--titulo);
        }
        .ficha-unidad, .ficha-detalle { color: var(--texto); }
        .ficha-detalle { margin-top: 0.55rem; }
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
            <span className="ficha-nombre">{ficha.nombre}</span>
            <span className="ficha-cifra">
              <span className="ficha-numero">{ficha.numero}</span>
              <span className="ficha-unidad">{ficha.unidad}</span>
            </span>
            <span className="ficha-detalle">{ficha.detalle}</span>
          </Link>
        ))}
      </div>

      <GraficoVisitasTalks anios={visitas.anios} />
    </div>
  );
}
