import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { EsqueletoInicio } from "@/components/admin/EsqueletoAdmin";
import { BotonExportarPdf } from "@/components/admin/BotonExportarPdf";
import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { GraficoVisitasDias, ListaPaginas } from "@/components/admin/GraficoVisitasDias";
import { GraficoVisitasTalks } from "@/components/admin/GraficoVisitasTalks";
import { MapaAudiencia } from "@/components/admin/MapaAudiencia";
import {
  IconoConsultas,
  IconoEventos,
  IconoInvitados,
  IconoNoticias,
  IconoPartners,
  IconoVoces,
  IconoTalks,
} from "@/components/admin/iconos-panel";
import { contarConsultasPendientes } from "@/services/consultas";
import { resumenVisitasSitio, visitasPorDia, visitasPorPagina, visitasPorPais } from "@/services/visitas";
import { contarInvitadosAdmin } from "@/services/invitados";
import { contarEventosAdmin } from "@/services/eventos";
import { contarArticulosAdmin } from "@/services/articulos";
import { contarNoticiasAdmin, visitasNoticiasPorAnioAdmin } from "@/services/noticias";
import { contarPartnersAdmin } from "@/services/partners";
import { contarTalksAdmin, visitasPorAnioAdmin } from "@/services/talks";

export const metadata: Metadata = { title: "Panel" };

export default function PaginaInicio({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string }>;
}) {
  return (
    <Suspense fallback={<EsqueletoInicio />}>
      <Inicio searchParams={searchParams} />
    </Suspense>
  );
}

async function Inicio({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  await connection();
  const { vista } = await searchParams;
  const audiencia = vista === "audiencia";
  const [talks, eventos, invitados, partners, visitas, noticias, voces, visitasNoticias, pendientes, visitasSitio, paises, dias, paginas] =
    await Promise.all([
      contarTalksAdmin(),
      contarEventosAdmin(),
      contarInvitadosAdmin(),
      contarPartnersAdmin(),
      visitasPorAnioAdmin(),
      contarNoticiasAdmin(),
      contarArticulosAdmin(),
      visitasNoticiasPorAnioAdmin(),
      contarConsultasPendientes(),
      resumenVisitasSitio(),
      visitasPorPais(),
      visitasPorDia(),
      visitasPorPagina(),
    ]);

  const fichas = [
    {
      href: "/admin/consultas",
      nombre: "Consultas",
      numero: pendientes,
      unidad: "sin responder",
      detalle: pendientes === 0 ? "Nada pendiente" : "Mensajes de contacto",
      Icono: IconoConsultas,
    },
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
      href: "/admin/voces",
      nombre: "Voces",
      numero: voces.publicados,
      unidad: voces.publicados === 1 ? "publicado" : "publicados",
      detalle: `${voces.borradores} en borrador`,
      Icono: IconoVoces,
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
          .fichas { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        .vistas-fila {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1rem;
          margin-top: 1.15rem;
        }
        .vistas-inicio {
          display: flex;
          gap: 1.25rem;
          margin-top: 0;
          border-bottom: 1px solid #e4e4e4;
          flex: 1;
          min-width: 0;
        }
        .dark .vistas-inicio { border-bottom-color: rgb(254 253 253 / 0.12); }
        .vistas-inicio a {
          margin-bottom: -1px;
          padding: 0.55rem 0.15rem 0.7rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #656565;
          text-decoration: none;
          border-bottom: 2px solid transparent;
        }
        .vistas-inicio a[aria-current="page"] {
          color: var(--titulo);
          border-bottom-color: var(--color-magenta);
        }
        .vistas-inicio a:hover { color: var(--titulo); }
        .vistas-inicio a:focus-visible { outline: 2px solid var(--color-magenta); outline-offset: 3px; }
      `}</style>
      <EncabezadoAdmin
        titulo="Panel"
        accion={
          <Link href="/admin/talks/nuevo" className="boton">
            Nuevo Talk
          </Link>
        }
      />
      <div className="vistas-fila">
        <nav className="vistas-inicio no-imprimir" aria-label="Vistas del inicio">
          <Link href="/admin" aria-current={audiencia ? undefined : "page"}>
            Resumen
          </Link>
          <Link href="/admin?vista=audiencia" aria-current={audiencia ? "page" : undefined}>
            Audiencia
          </Link>
        </nav>
        {audiencia ? <BotonExportarPdf /> : null}
      </div>
      {audiencia ? (
        <div className="informe-audiencia">
          <style>{`
            .informe-impreso { display: none; }
            @media print {
              @page { size: A4; margin: 14mm; }
              .barra-panel,
              .barra-bienvenida,
              .no-imprimir,
              .vistas-fila,
              .marco-modulo > div > header { display: none !important; }
              .marco-panel,
              .zona-panel,
              .zona-contenido,
              .marco-modulo,
              .informe-audiencia {
                display: block !important;
                background: #ffffff !important;
                min-height: 0 !important;
                padding: 0 !important;
                color: #1a1a1a !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .informe-impreso {
                display: flex !important;
                align-items: flex-end;
                justify-content: space-between;
                gap: 1rem;
                margin: 0 0 1rem;
                padding-bottom: 0.75rem;
                border-bottom: 2px solid #252875;
              }
              .informe-impreso img { height: 2.4rem; width: auto; }
              .informe-impreso p { margin: 0; text-align: right; }
              .informe-impreso .informe-nombre {
                font-size: 1.25rem;
                font-weight: 300;
                color: #1a1a1a;
              }
              .informe-impreso .informe-fecha {
                margin-top: 0.15rem;
                font-size: 0.75rem;
                color: #656565;
              }
              .visitas-dias,
              .audiencia,
              .paginas-visitas {
                break-inside: avoid;
                background: #ffffff !important;
                color: #1a1a1a !important;
              }
              .visitas-dias h2,
              .audiencia h2,
              .paginas-visitas h2,
              .audiencia-numero,
              .audiencia-nombre,
              .audiencia-total,
              .paginas-visitas .nombre,
              .paginas-visitas .total { color: #1a1a1a !important; }
              .visitas-dias p,
              .audiencia-unidad,
              .audiencia-nota,
              .paginas-visitas .vacio { color: #656565 !important; }
              .visitas-dias svg { min-width: 0 !important; width: 100% !important; }
              .audiencia-geochart { height: 14rem !important; }
            }
          `}</style>
          <header className="informe-impreso">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/logo-positivo.png" alt="Talks Portuarios" />
            <div>
              <p className="informe-nombre">Audiencia</p>
              <p className="informe-fecha">
                {new Intl.DateTimeFormat("es-PE", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "America/Lima",
                }).format(new Date())}
              </p>
            </div>
          </header>
          <GraficoVisitasDias dias={dias} />
          <MapaAudiencia paises={paises} total={visitasSitio.total} esteMes={visitasSitio.esteMes} />
          <ListaPaginas paginas={paginas} />
        </div>
      ) : (
      <>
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
      </>
      )}
    </div>
  );
}
