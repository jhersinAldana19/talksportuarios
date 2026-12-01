import { slugValido } from "@/lib/slug";
import { registrarVisitaTalk } from "@/services/talks";

export async function POST(solicitud: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await solicitud.json();
  } catch {
    return new Response(null, { status: 400 });
  }

  const slug =
    typeof cuerpo === "object" && cuerpo !== null && "slug" in cuerpo
      ? (cuerpo as { slug: unknown }).slug
      : null;

  if (typeof slug !== "string" || !slugValido(slug)) {
    return new Response(null, { status: 400 });
  }

  await registrarVisitaTalk(slug);
  return new Response(null, { status: 204 });
}
