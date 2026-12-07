import { registrarVisitaSitio } from "@/services/visitas";

export async function POST() {
  await registrarVisitaSitio();
  return new Response(null, { status: 204 });
}
