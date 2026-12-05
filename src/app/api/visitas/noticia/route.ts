import { slugValido } from "@/lib/slug";
import { registrarVisitaNoticia } from "@/services/noticias";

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

  await registrarVisitaNoticia(slug);
  return new Response(null, { status: 204 });
}
