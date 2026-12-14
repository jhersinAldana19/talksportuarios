"use client";

import { useEffect, useState } from "react";

export type FotoNota = { url: string; leyenda: string; alt: string };

type Props = {
  fotos: FotoNota[];
  etiquetaGaleria: string;
  etiquetaCarrusel: string;
  anterior: string;
  siguiente: string;
};

export function GaleriaNota({ fotos, etiquetaGaleria, etiquetaCarrusel, anterior, siguiente }: Props) {
  const [indice, setIndice] = useState(0);
  const total = fotos.length;
  const varias = total > 1;
  const actual = Math.min(indice, Math.max(0, total - 1));
  const foto = fotos[actual];

  useEffect(() => {
    if (total < 2) return;
    const img = new Image();
    img.src = fotos[(actual + 1) % total].url;
  }, [actual, fotos, total]);

  if (!foto) return null;

  function ir(delta: number) {
    setIndice((previo) => (previo + delta + total) % total);
  }

  return (
    <section
      className="nota-carrusel"
      aria-roledescription={etiquetaCarrusel}
      aria-label={etiquetaGaleria}
      tabIndex={varias ? 0 : undefined}
      onKeyDown={(evento) => {
        if (!varias) return;
        if (evento.key === "ArrowLeft") {
          evento.preventDefault();
          ir(-1);
        } else if (evento.key === "ArrowRight") {
          evento.preventDefault();
          ir(1);
        }
      }}
      onTouchStart={(evento) => {
        const toque = evento.changedTouches[0];
        if (!toque) return;
        evento.currentTarget.dataset.x = String(toque.clientX);
        evento.currentTarget.dataset.y = String(toque.clientY);
      }}
      onTouchEnd={(evento) => {
        if (!varias) return;
        const toque = evento.changedTouches[0];
        const x = Number(evento.currentTarget.dataset.x);
        const y = Number(evento.currentTarget.dataset.y);
        if (!toque || Number.isNaN(x) || Number.isNaN(y)) return;
        const dx = toque.clientX - x;
        const dy = toque.clientY - y;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
        ir(dx < 0 ? 1 : -1);
      }}
    >
      <style>{`
        .nota-carrusel { margin-top: 1.35rem; outline: none; touch-action: pan-y; }
        .nota-carrusel:focus-visible { outline: 2px solid var(--color-marino); outline-offset: 4px; }
        .nota-carrusel-marco {
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          background: var(--suave);
        }
        .nota-carrusel-marco img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          animation: nota-fade 300ms ease;
        }
        .nota-carrusel-leyenda {
          margin: 0.7rem 0 0;
          font-family: var(--font-inter), Inter, sans-serif;
          font-size: 0.9375rem;
          font-weight: 400;
          line-height: 1.45;
          color: var(--texto);
        }
        .nota-carrusel-controles {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-top: 0.85rem;
        }
        .nota-carrusel-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          padding: 0;
          border: 2px solid var(--color-marino);
          border-radius: 999px;
          background: transparent;
          color: var(--color-marino);
          cursor: pointer;
        }
        .nota-carrusel-btn:hover { background: color-mix(in srgb, var(--color-marino) 8%, transparent); }
        .nota-carrusel-btn:focus-visible { outline: 2px solid var(--color-marino); outline-offset: 3px; }
        .dark .nota-carrusel-btn { border-color: var(--color-claro); color: var(--color-claro); }
        .dark .nota-carrusel-btn:hover { background: color-mix(in srgb, var(--color-claro) 12%, transparent); }
        .dark .nota-carrusel-btn:focus-visible,
        .dark .nota-carrusel:focus-visible { outline-color: var(--color-claro); }
        .nota-carrusel-cuenta {
          font-family: var(--font-inter), Inter, sans-serif;
          font-size: 0.9375rem;
          font-weight: 700;
          color: color-mix(in srgb, var(--texto) 55%, transparent);
          font-variant-numeric: tabular-nums;
        }
        @media (prefers-reduced-motion: reduce) {
          .nota-carrusel-marco img { animation: none; }
        }
        @keyframes nota-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
      <div className="nota-carrusel-marco">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={foto.url} src={foto.url} alt={foto.alt || foto.leyenda} fetchPriority="high" />
      </div>
      {foto.leyenda ? <p className="nota-carrusel-leyenda">{foto.leyenda}</p> : null}
      {varias ? (
        <div className="nota-carrusel-controles">
          <button type="button" className="nota-carrusel-btn" aria-label={anterior} onClick={() => ir(-1)}>
            <Flecha direccion="izquierda" />
          </button>
          <button type="button" className="nota-carrusel-btn" aria-label={siguiente} onClick={() => ir(1)}>
            <Flecha direccion="derecha" />
          </button>
          <p className="nota-carrusel-cuenta" aria-live="polite">
            {actual + 1} / {total}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function Flecha({ direccion }: { direccion: "izquierda" | "derecha" }) {
  const izquierda = direccion === "izquierda";
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={izquierda ? "M15.5 5.5 8.5 12l7 6.5" : "M8.5 5.5 15.5 12l-7 6.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
