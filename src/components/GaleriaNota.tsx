"use client";

import { useLayoutEffect, useRef, useState } from "react";

export type FotoNota = { url: string; ancho: number; alto: number };

const SEPARACION = 10;

type Fila = { fotos: FotoNota[]; alto: number; justificar: boolean };

/** Reparte las fotos en filas que ocupan el ancho disponible, cada una con su proporción. */
function filasDe(fotos: FotoNota[], contenedor: number): Fila[] {
  if (contenedor <= 0 || fotos.length === 0) return [];
  const objetivo = contenedor < 560 ? 190 : 230;
  const aspecto = (foto: FotoNota) => (foto.ancho > 0 && foto.alto > 0 ? foto.ancho / foto.alto : 1.5);
  const filas: Fila[] = [];
  let actual: FotoNota[] = [];
  let suma = 0;

  const cerrar = (items: FotoNota[], sumaAspectos: number) => {
    const huecos = SEPARACION * Math.max(0, items.length - 1);
    let alto = (contenedor - huecos) / sumaAspectos;
    let justificar = true;
    if (alto > objetivo * 1.25) {
      alto = objetivo;
      justificar = false;
    }
    filas.push({ fotos: items, alto, justificar });
  };

  for (const foto of fotos) {
    const proporcion = aspecto(foto);
    const sumaNueva = suma + proporcion;
    const anchoFila = sumaNueva * objetivo + SEPARACION * actual.length;
    if (actual.length > 0 && anchoFila > contenedor) {
      cerrar(actual, suma);
      actual = [];
      suma = 0;
    }
    actual.push(foto);
    suma += proporcion;
  }
  if (actual.length > 0) cerrar(actual, suma);
  return filas;
}

export function GaleriaNota({ fotos }: { fotos: FotoNota[] }) {
  const marco = useRef<HTMLDivElement>(null);
  const [contenedor, setContenedor] = useState(1040);

  useLayoutEffect(() => {
    const elemento = marco.current;
    if (!elemento) return;
    const medir = () => setContenedor(elemento.clientWidth);
    medir();
    const observar = new ResizeObserver(medir);
    observar.observe(elemento);
    return () => observar.disconnect();
  }, []);

  const filas = filasDe(fotos, contenedor);

  return (
    <div ref={marco} className="nota-galeria">
      <style>{`
        .nota-galeria { margin-top: 1.5rem; }
        .nota-galeria-fila { display: flex; align-items: flex-start; }
        .nota-galeria-fila + .nota-galeria-fila { margin-top: ${SEPARACION}px; }
        .nota-galeria img { display: block; max-width: none; border-radius: 3px; }
      `}</style>
      {filas.map((fila) => (
        <div
          key={fila.fotos.map((foto) => foto.url).join()}
          className="nota-galeria-fila"
          style={{ gap: SEPARACION, justifyContent: fila.justificar ? "stretch" : "flex-start" }}
        >
          {(() => {
            const anchos = fila.fotos.map((foto) => {
              const proporcion = foto.ancho > 0 && foto.alto > 0 ? foto.ancho / foto.alto : 1.5;
              return Math.max(1, Math.round(fila.alto * proporcion));
            });
            if (fila.justificar && anchos.length > 0) {
              const ocupado = anchos.reduce((total, ancho) => total + ancho, 0) + SEPARACION * (anchos.length - 1);
              anchos[anchos.length - 1] = Math.max(1, anchos[anchos.length - 1] + (contenedor - ocupado));
            }
            return fila.fotos.map((foto, indice) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={foto.url}
                src={foto.url}
                alt=""
                width={anchos[indice]}
                height={Math.round(fila.alto)}
                style={{ width: anchos[indice], height: fila.alto, flex: "0 0 auto" }}
              />
            ));
          })()}
        </div>
      ))}
    </div>
  );
}
