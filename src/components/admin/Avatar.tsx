/* eslint-disable @next/next/no-img-element */

// Partículas que no cuentan como apellido: «Stephany Del Pino» → S + P.
const PARTICULAS = new Set(["de", "del", "la", "las", "los", "y", "da", "das", "do", "dos", "van", "von", "di"]);

/** Iniciales del primer nombre y del primer apellido. «Jhersin Aldana» → «JA». */
export function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return "?";
  const primera = palabras[0][0];
  const apellido = palabras.slice(1).find((p) => !PARTICULAS.has(p.toLowerCase()));
  return (primera + (apellido?.[0] ?? "")).toLocaleUpperCase("es-PE");
}

const TAMAÑOS = {
  chico: "size-8 text-xs",
  medio: "size-10 text-sm",
  grande: "size-24 text-3xl",
};

/** Foto de perfil o, si no hay, círculo con las iniciales. */
export function Avatar({
  nombre,
  fotoUrl,
  tamaño = "medio",
}: {
  nombre: string;
  fotoUrl?: string | null;
  tamaño?: keyof typeof TAMAÑOS;
}) {
  const clase = `${TAMAÑOS[tamaño]} shrink-0 rounded-full`;
  if (fotoUrl) return <img src={fotoUrl} alt="" className={`${clase} object-cover`} />;
  return (
    <span
      aria-hidden
      className={`${clase} inline-flex items-center justify-center bg-marino font-medium tracking-wide text-claro dark:bg-magenta`}
    >
      {iniciales(nombre)}
    </span>
  );
}
