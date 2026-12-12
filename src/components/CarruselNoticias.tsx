"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type TarjetaNoticia = {
  id: string;
  href: string | null;
  titulo: string;
  fecha: string;
  fechaIso: string;
  portada: string | null;
  patrocinado: boolean;
};

/** Hero de /noticias. Imágenes del panel y un texto centrado, también editable. */
export function CarruselNoticias({
  noticias,
  titulo,
  etiquetaImagen,
}: {
  noticias: TarjetaNoticia[];
  titulo: string;
  etiquetaImagen: string;
}) {
  const [indice, setIndice] = useState(0);
  const conFoto = noticias.filter((noticia) => noticia.portada);
  const actual = conFoto.length === 0 ? 0 : Math.min(indice, conFoto.length - 1);

  useEffect(() => {
    if (conFoto.length < 2) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const id = window.setInterval(() => {
      setIndice((i) => (i + 1) % conFoto.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [conFoto.length]);

  return (
    <section className="hero-noticias" aria-roledescription="carrusel" aria-label="Imágenes">
      <style>{`
        .hero-noticias { position: relative; }
        .hero-noticias-marco {
          position: relative;
          height: 14rem;
          background: #08091d;
          overflow: hidden;
        }
        .hero-noticias-slide {
          position: absolute;
          inset: 0;
          opacity: 0;
          pointer-events: none;
        }
        .hero-noticias-slide.es-activa {
          opacity: 1;
          pointer-events: auto;
        }
        .hero-noticias-slide img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }
        .hero-noticias-velo {
          position: absolute;
          inset: 0;
          background: rgb(8 9 29 / 0.45);
          pointer-events: none;
          z-index: 1;
        }
        .hero-noticias-titulo {
          position: absolute;
          inset: 0;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0;
          padding: 0 2rem;
          pointer-events: none;
          text-align: center;
          font-size: 1.75rem;
          font-weight: 300;
          line-height: 1.15;
          color: var(--color-claro);
        }
        @media (min-width: 640px) {
          .hero-noticias-titulo { font-size: 2.25rem; }
        }
        .hero-noticias-puntos {
          position: absolute;
          right: 1rem;
          bottom: 0.75rem;
          z-index: 2;
          display: flex;
          gap: 0.4rem;
        }
        .hero-noticias-puntos button {
          width: 0.55rem;
          height: 0.55rem;
          padding: 0;
          border: 0;
          border-radius: 0;
          background: rgb(255 255 255 / 0.45);
          cursor: pointer;
        }
        .hero-noticias-puntos button.es-activo { background: var(--color-claro); }
      `}</style>
      <div className="hero-noticias-marco">
        {conFoto.map((noticia, i) => {
          const foto = (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={noticia.portada ?? ""} alt="" />
          );
          return (
            <div
              key={noticia.id}
              className={`hero-noticias-slide${i === actual ? " es-activa" : ""}`}
              aria-hidden={i !== actual}
            >
              {noticia.href ? <Link href={noticia.href}>{foto}</Link> : foto}
            </div>
          );
        })}
        <div className="hero-noticias-velo" />
        <h1 className="hero-noticias-titulo">{titulo}</h1>
        {conFoto.length > 1 ? (
          <div className="hero-noticias-puntos">
            {conFoto.map((noticia, i) => (
              <button
                key={noticia.id}
                type="button"
                className={i === actual ? "es-activo" : undefined}
                aria-label={`${etiquetaImagen} ${i + 1}`}
                onClick={() => setIndice(i)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
