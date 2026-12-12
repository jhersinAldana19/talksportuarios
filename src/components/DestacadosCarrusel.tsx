import { ui } from "@/i18n/interfaz";
import type { Idioma } from "@/lib/idioma";
import type { DestacadoSlide } from "@/services/destacados";
import { DestacadosCarruselCliente } from "./DestacadosCarruselCliente";

/** Server Component: deja el primer slide en el HTML inicial vía el cliente (SSR de React). */
export function DestacadosCarrusel({ slides, idioma }: { slides: DestacadoSlide[]; idioma: Idioma }) {
  if (slides.length === 0) return null;
  const t = ui(idioma);

  return (
    <section aria-labelledby="destacados-titulo">
      <h2 id="destacados-titulo" className="text-2xl font-light text-titulo">
        {t.destacados}
      </h2>
      <div className="mt-4">
        <DestacadosCarruselCliente
          slides={slides}
          textos={{
            region: t.destacados,
            carrusel: t.carrusel,
            diapositiva: t.diapositiva,
            anterior: t.anterior,
            siguiente: t.siguiente,
            pausar: t.pausar,
            reanudar: t.reanudar,
            pausa: t.pausa,
            reanudarCorto: t.reanudarCorto,
            diapositivas: t.diapositivas,
            patrocinado: t.patrocinado,
            posicion: idioma === "en" ? "of" : "de",
            ir: idioma === "en" ? "Go to slide" : "Ir a diapositiva",
          }}
        />
      </div>
    </section>
  );
}
