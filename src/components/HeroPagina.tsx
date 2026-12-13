import Image from "next/image";

/**
 * Banner de una página interior: una foto a todo el ancho, velo azul y el título al centro.
 * Misma altura, velo y título que el hero de /noticias, para que se lea como una sola línea visual.
 */
export function HeroPagina({
  titulo,
  imagen,
  posicion = "50% 40%",
}: {
  titulo: string;
  imagen: string;
  /** Encuadre de la foto dentro del banner. */
  posicion?: string;
}) {
  return (
    <section className="hero-pagina">
      <style>{`
        .hero-pagina {
          position: relative;
          height: 14rem;
          overflow: hidden;
          background: #08091d;
        }
        .hero-pagina::after {
          content: "";
          position: absolute;
          inset: 0;
          background: rgb(8 9 29 / 0.45);
          pointer-events: none;
        }
        .hero-pagina h1 {
          position: absolute;
          inset: 0;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0;
          padding: 0 2rem;
          text-align: center;
          font-size: 1.75rem;
          font-weight: 300;
          line-height: 1.15;
          color: var(--color-claro);
        }
        @media (min-width: 640px) {
          .hero-pagina h1 { font-size: 2.25rem; }
        }
      `}</style>
      <Image
        src={imagen}
        alt=""
        fill
        priority
        sizes="100vw"
        quality={85}
        className="object-cover"
        style={{ objectPosition: posicion }}
        unoptimized={imagen.startsWith("http")}
      />
      <h1>{titulo}</h1>
    </section>
  );
}
