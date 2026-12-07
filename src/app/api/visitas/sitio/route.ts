import { paisDeSolicitud } from "@/lib/pais-visita";
import { registrarVisitaPagina, registrarVisitaSitio, rutaPublica } from "@/services/visitas";

export async function POST(solicitud: Request) {
  let cuerpo: { ruta?: unknown; sitio?: unknown } = {};
  try {
    const texto = await solicitud.text();
    if (texto) cuerpo = JSON.parse(texto) as { ruta?: unknown; sitio?: unknown };
  } catch {
    cuerpo = {};
  }

  // El contador anterior no mandaba cuerpo: esa llamada sigue siendo una visita al sitio.
  const sitio = cuerpo.sitio === true || (cuerpo.ruta === undefined && cuerpo.sitio === undefined);
  if (sitio) {
    const pais = await paisDeSolicitud(solicitud);
    await registrarVisitaSitio(pais);
  }
  if (typeof cuerpo.ruta === "string" && rutaPublica(cuerpo.ruta)) {
    await registrarVisitaPagina(cuerpo.ruta);
  }
  return new Response(null, { status: 204 });
}
