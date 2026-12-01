/* eslint-disable @next/next/no-img-element */
// Logo oficial 2026 (PNG con transparencia).
// Positivo: azul + magenta, para fondo claro.
// Contraste: blanco + magenta, para la barra y el pie (fondo azul).
// En modo oscuro, el positivo se cambia solo por el de contraste.
// Si hay logoUrl en la configuración del sitio, se muestra esa imagen.

const CLASE = "h-10 w-auto max-w-full sm:h-12";

export function Logo({
  claro = false,
  logoUrl = null,
  alt = "Talks Portuarios",
}: {
  claro?: boolean;
  /** Imagen personalizada desde panel Marca. Null = logo oficial. */
  logoUrl?: string | null;
  alt?: string;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={alt}
        className={`${CLASE} max-w-[10rem] object-contain ${claro ? "brightness-0 invert" : ""}`}
      />
    );
  }

  if (claro) {
    return <img src="/marca/logo-contraste.png" alt={alt} width={1134} height={346} className={CLASE} />;
  }

  return (
    <>
      <img src="/marca/logo-positivo.png" alt={alt} width={1134} height={346} className={`${CLASE} dark:hidden`} />
      <img src="/marca/logo-contraste.png" alt={alt} width={1134} height={346} className={`${CLASE} hidden dark:block`} />
    </>
  );
}
