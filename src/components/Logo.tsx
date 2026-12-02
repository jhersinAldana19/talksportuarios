/* eslint-disable @next/next/no-img-element */
// Logo de Talks Portuarios. Hay dos versiones:
// Positivo: azul + magenta, para fondo claro.
// Contraste: blanco + magenta, para la barra y el pie (fondo azul) y para el modo oscuro.
// Cada una se puede cambiar desde Panel > Configuración > Marca. Null = logo oficial 2026.

const CLASE = "h-10 w-auto max-w-full sm:h-12";
const POSITIVO_OFICIAL = "/marca/logo-positivo.png";
const CONTRASTE_OFICIAL = "/marca/logo-contraste.png";

function Imagen({ src, oficial, alt, clase }: { src: string | null; oficial: string; alt: string; clase: string }) {
  if (src) return <img src={src} alt={alt} className={`${clase} max-w-[12rem] object-contain`} />;
  return <img src={oficial} alt={alt} width={1134} height={346} className={clase} />;
}

export function Logo({
  claro = false,
  logoUrl = null,
  logoContrasteUrl = null,
  alt = "Talks Portuarios",
}: {
  /** true = fondo oscuro (barra, pie): solo se usa el logo de contraste. */
  claro?: boolean;
  /** Logo positivo subido desde el panel. */
  logoUrl?: string | null;
  /** Logo de contraste subido desde el panel. */
  logoContrasteUrl?: string | null;
  alt?: string;
}) {
  if (claro) {
    return <Imagen src={logoContrasteUrl} oficial={CONTRASTE_OFICIAL} alt={alt} clase={CLASE} />;
  }

  return (
    <>
      <Imagen src={logoUrl} oficial={POSITIVO_OFICIAL} alt={alt} clase={`${CLASE} dark:hidden`} />
      <Imagen src={logoContrasteUrl} oficial={CONTRASTE_OFICIAL} alt={alt} clase={`${CLASE} hidden dark:block`} />
    </>
  );
}
