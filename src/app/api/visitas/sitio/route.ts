import { paisDeSolicitud } from "@/lib/pais-visita";
import { registrarVisitaSitio } from "@/services/visitas";

export async function POST(solicitud: Request) {
  const pais = await paisDeSolicitud(solicitud);
  await registrarVisitaSitio(pais);
  return new Response(null, { status: 204 });
}
